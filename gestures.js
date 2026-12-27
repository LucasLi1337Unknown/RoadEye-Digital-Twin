const $=id=>document.getElementById(id)
export function controls(signal){
 let stop=false,stream,pose,last=0,raised=false,start,active=false
 const panel=$('guide'),ctx=panel.getContext('2d')
 const send=v=>{stop=v<0;signal(v)}
 const release=()=>send($('axis').selectedIndex)
 $('demo').onclick=()=>{stop=!stop;$('demo').textContent=stop?'Show release':'Show stop'}
 panel.onpointerdown=e=>{start=[e.clientX,e.clientY];panel.setPointerCapture(e.pointerId)}
 panel.onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=start[1]-e.clientY;start=null
  if(dy>38&&dy>Math.abs(dx))send(-1)
  else if(dx>38&&dx>Math.abs(dy))release()
 }
 function animate(t){
  requestAnimationFrame(animate)
  if($('game').hidden)return
  ctx.clearRect(0,0,300,140)
  ctx.fillStyle='#ffe4c7';ctx.beginPath();ctx.arc(150,33,15,0,7);ctx.fill()
  ctx.fillStyle='#97e474';ctx.fillRect(133,50,34,55)
  ctx.fillStyle='white';ctx.fillRect(130,16,40,10);ctx.fillRect(133,80,34,6)
  ctx.lineWidth=10;ctx.lineCap='round';ctx.strokeStyle='#dceffa'
  const f=(1-Math.cos(t/300))/2
  function arm(a,b,c,d,e,h){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineTo(e,h);ctx.stroke()}
  if(stop){arm(166,56,183,34,184,10);arm(134,56,119,80,119,101)}
  else{arm(166,56,199,56,229,56);arm(134,56,105+18*f,56+15*f,73+83*f,56+12*f)}
  ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillText(stop?'STOP  ·  ↑':'RELEASE  ·  →',150,128)
  if(stream&&pose&&t-last>90&&$('video').readyState>=2){
   last=t
   const p=pose.detectForVideo($('video'),t).landmarks[0]
   if(!p||[11,12,15,16].some(i=>p[i].visibility<.55))return
   const span=Math.abs(p[11].x-p[12].x)
   if(span<.07)return
   if(p[15].y<p[11].y-span*.65){send(-1);raised=false}
   else if(p[15].x<p[11].x-span*.5&&Math.abs(p[15].y-p[11].y)<span*.6){
    if(p[16].x>p[12].x+span*.5)raised=true
    if(raised&&p[16].x<p[12].x){release();raised=false}
   }else raised=false
  }
 }
 requestAnimationFrame(animate)
 function disable(){
  active=false;stream?.getTracks().forEach(t=>t.stop());stream=null;raised=false
  $('video').srcObject=null;$('video').hidden=true;$('camera').textContent='Enable camera practice'
 }
 $('camera').onclick=async()=>{
  if(active)return disable()
  active=true;$('camera').textContent='Cancel camera'
  try{
   const root='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
   const {FilesetResolver,PoseLandmarker}=await import(root+'/vision_bundle.mjs')
   pose??=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(root+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO'})
   if(!active)return
   const input=await navigator.mediaDevices.getUserMedia({video:true,audio:false})
   if(!active){input.getTracks().forEach(t=>t.stop());return}
   stream=input;$('video').srcObject=stream;$('video').hidden=false;await $('video').play()
   $('camera').textContent='Stop camera'
   $('camMsg').textContent='Show both wrists. Lift left wrist to stop. Extend both arms, then sweep your right hand to your chest to release.'
  }catch{disable();$('camMsg').textContent='Camera or model unavailable. Use swipes or arrow keys.'}
 }
 window.addEventListener('pagehide',disable)
 return disable
}
