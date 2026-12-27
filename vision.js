// Camera-only inference. Never send frames to a remote inference endpoint.
const $=id=>document.getElementById(id)
const mpRoot='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
const classes={0:'Person',1:'Bicycle',2:'Car',3:'Motorcycle',5:'Bus',7:'Truck',9:'Traffic light'}
// Run YOLO off the UI thread so slow inference cannot freeze the controls.
function detector(){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([YOLO_WORKER],{type:'text/javascript'}))
  const worker=new Worker(url,{type:'module'})
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  let fail=reject,done
  worker.onerror=e=>{worker.terminate();fail(Error(e.message||'Detector worker unavailable'))}
  worker.onmessage=({data})=>{
   if(data.error){worker.terminate();fail(Error(data.error));return}
   if(data.ready)resolve(async video=>{
    const frame=await createImageBitmap(video)
    return new Promise((accept,deny)=>{
     done=accept;fail=deny
     worker.postMessage(frame,[frame])
    })
   })
   else done(data.boxes)
  }
 })
}
async function poseModel(){
 const {FilesetResolver,PoseLandmarker}=await import(mpRoot+'/vision_bundle.mjs')
 return PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(mpRoot+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO'})
}
export function camera(send,release){
 const video=$('video'),overlay=$('overlay'),ctx=overlay.getContext('2d')
 const probe=document.createElement('canvas');probe.width=48;probe.height=36
 const sample=probe.getContext('2d',{willReadFrequently:true})
 let id=0,active=false,posePromise,yoloPromise
 function disable(){
  id++;active=false;video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null
  $('preview').hidden=true;$('camera').textContent='Enable camera practice'
  $('camMsg').textContent='Camera off · No video saved. Models download separately.'
 }
 function load(key,factory,ready){
  const status=$(key),ticket=id
  status.textContent='Loading…'
  const timer=setTimeout(()=>{if(id===ticket)status.textContent='Download slow or blocked. Preview still works.'},15000)
  factory().then(value=>{if(ticket===id)ready(value)}).catch(e=>{
   if(ticket===id)status.textContent='Unavailable · '+e.message.slice(0,80)
  }).finally(()=>clearTimeout(timer))
 }
 function start(ticket){
  let pose,infer,busy=false,boxes=[],prior,armed=0,cmd='',lastPose=-200,lastDetect=-500,lastDraw=-100
  let points=[],poseFrames=0,objectFrames=0
  function models(){
   if(!pose)load('poseStatus',()=>posePromise??=poseModel().catch(e=>{posePromise=null;throw e}),p=>pose=p)
   if(!infer)load('yoloStatus',()=>yoloPromise??=detector().catch(e=>{yoloPromise=null;throw e}),p=>infer=p)
  }
  $('retryModels').onclick=models
  models()
  function recognize(t){
   points=pose.detectForVideo(video,t).landmarks[0]||[]
   const p=points,span=p.length?Math.abs(p[11].x-p[12].x):0
   let text='Step back · show both wrists'
   if(span>.07&&[11,12,15,16].every(i=>p[i].visibility>.55)){
    const left=p[15],right=p[16]
    text='Tracking · extend arms'
    if(left.y<p[11].y-span*.65){send(-1);armed=0;cmd='STOP';text='Stop recognized'}
    else if(left.x<p[11].x-span*.5&&Math.abs(left.y-p[11].y)<span*.65){
     if(right.x>p[12].x+span*.5)armed=t
     if(armed&&t-armed<2500){
      text='Armed · sweep right hand inward'
      if(right.x<p[12].x){armed=0;release();cmd='RELEASE '+$('axis').value;text='Release recognized'}
     }
    }
   }else armed=0
   $('poseStatus').textContent=text+' · '+(++poseFrames)
   $('lastCmd').textContent=cmd||'No gesture yet'
  }
  function tick(t){
   if(ticket!==id)return
   requestAnimationFrame(tick)
   if(video.readyState<2||t-lastDraw<65)return
   lastDraw=t
   const w=640,h=Math.round(w*video.videoHeight/video.videoWidth)
   if(overlay.height!==h)overlay.height=h
   ctx.clearRect(0,0,w,h)
   sample.drawImage(video,0,0,48,36)
   const data=sample.getImageData(0,0,48,36).data
   let motion=0
   ctx.fillStyle='#ffb84080'
   if(prior)for(let i=0;i<data.length;i+=4){
    if(Math.abs(data[i+1]-prior[i+1])>30){
     motion++;ctx.fillRect((47-i/4%48)*w/48,Math.floor(i/192)*h/36,6,6)
    }
   }
   prior=data;$('motion').textContent=Math.round(motion/1728*100)+'% changed'
   if(pose&&t-lastPose>110){
    lastPose=t
    try{recognize(t)}catch{pose=null;posePromise=null;points=[];$('poseStatus').textContent='Pose error · retry models'}
   }
   if(infer&&!busy&&t-lastDetect>450){
    busy=true;lastDetect=t
    infer(video).then(b=>{
     if(ticket!==id)return
     boxes=b;$('yoloStatus').textContent=b.length+' boxes · frame '+(++objectFrames)
    }).catch(e=>{if(ticket===id){infer=null;boxes=[];yoloPromise=null;$('yoloStatus').textContent='Inference failed · retry models'}}).finally(()=>busy=false)
   }
   ctx.lineWidth=4;ctx.strokeStyle='#42ffcf';ctx.fillStyle='#42ffcf';ctx.font='bold 21px Arial'
   for(const b of boxes){
    const x=(1-b.x-b.w)*w,y=b.y*h
    ctx.strokeRect(x,y,b.w*w,b.h*h)
    const text=classes[b.cls]+' '+Math.round(b.score*100)+'%',a=Math.max(0,x),top=Math.max(0,y-29)
    ctx.fillStyle='#07372f';ctx.fillRect(a,top,ctx.measureText(text).width+14,29)
    ctx.fillStyle='#42ffcf';ctx.fillText(text,a+6,top+22)
   }
   for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16]]){
    const u=points[a],v=points[b]
    if(!u||u.visibility<.45||v.visibility<.45)continue
    ctx.strokeStyle='#67caff';ctx.beginPath();ctx.moveTo((1-u.x)*w,u.y*h);ctx.lineTo((1-v.x)*w,v.y*h);ctx.stroke()
    for(const p of [u,v]){ctx.beginPath();ctx.arc((1-p.x)*w,p.y*h,8,0,7);ctx.fillStyle='white';ctx.fill()}
   }
  }
  requestAnimationFrame(tick)
 }
 $('camera').onclick=async()=>{
  if(active)return disable()
  const ticket=++id;active=true;$('camera').textContent='Cancel camera';$('camMsg').textContent='Waiting for camera permission…'
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},facingMode:'user'},audio:false})
   if(ticket!==id){stream.getTracks().forEach(t=>t.stop());return}
   video.srcObject=stream;video.muted=true
   await video.play()
   if(ticket!==id)return
   stream.getVideoTracks()[0].onended=()=>{if(ticket===id)disable()}
   $('preview').hidden=false;$('camera').textContent='Stop camera';$('lastCmd').textContent='No gesture yet'
   $('camMsg').textContent='Live · Lift your left wrist to stop. Extend both arms, then sweep your right hand to your chest to release.'
   $('camera').scrollIntoView({block:'nearest'})
   start(ticket)
  }catch(e){
   if(ticket!==id)return
   disable();$('camMsg').textContent=({NotAllowedError:'Camera access denied. Check site and system camera permissions.',NotReadableError:'Camera busy. Close other camera apps and retry.',NotFoundError:'No camera found.'})[e.name]||'Could not open camera · '+e.name
  }
 }
 window.addEventListener('pagehide',disable)
 return disable
}
