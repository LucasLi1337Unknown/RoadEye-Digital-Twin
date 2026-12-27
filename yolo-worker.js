const modelURL='https://huggingface.co/aaurelions/yolo11n.onnx/resolve/f46d9b72aa9a0f02bc00484446e2310b1a549bce/yolo11n.onnx'
const ortRoot='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/'
const mpRoot='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
const classes={0:'Person',1:'Bicycle',2:'Car',3:'Motorcycle',5:'Bus',7:'Truck',9:'Traffic light'}
async function detector(){
 const ort=await import(ortRoot+'ort.wasm.min.mjs')
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=ortRoot
 const resp=await fetch(modelURL,{credentials:'omit'})
 if(!resp.ok)throw Error('Weights HTTP '+resp.status)
 const session=await ort.InferenceSession.create(await resp.arrayBuffer(),{executionProviders:['wasm']})
 const canvas=new OffscreenCanvas(640,640);canvas.width=canvas.height=640
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),n=640*640
 return async video=>{
  const k=640/Math.max(video.width,video.height)
  const w=video.width*k,h=video.height*k,x=(640-w)/2,y=(640-h)/2
  ctx.fillStyle='#727272';ctx.fillRect(0,0,640,640);ctx.drawImage(video,x,y,w,h)
  const rgba=ctx.getImageData(0,0,640,640).data,rgb=new Float32Array(n*3)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)rgb[j*n+i]=rgba[4*i+j]/255
  const result=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',rgb,[1,3,640,640])})
  const {data,dims}=result[session.outputNames[0]]
  if(dims[1]!==84)throw Error('Unexpected model output')
  const boxes=[],count=dims[2]
  for(let i=0;i<count;i++){
   let score=.36,cls=-1
   for(let j=0;j<80;j++)if(data[(4+j)*count+i]>score){score=data[(4+j)*count+i];cls=j}
   if(!(cls in classes))continue
   const bw=data[2*count+i],bh=data[3*count+i]
   boxes.push({cls,score,x:(data[i]-bw/2-x)/w,y:(data[count+i]-bh/2-y)/h,w:bw/w,h:bh/h})
  }
  const kept=[]
  for(const a of boxes.sort((a,b)=>b.score-a.score)){
   if(!kept.some(b=>{
    const area=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
    return a.cls===b.cls&&area>.45*(a.w*a.h+b.w*b.h-area)
   }))kept.push(a)
   if(kept.length>=15)break
  }
  return kept
 }
}

try{
 const infer=await detector()
 self.onmessage=async({data})=>{
  try{self.postMessage({boxes:await infer(data)})}
  catch(e){self.postMessage({error:e.message})}
  finally{data.close()}
 }
 self.postMessage({ready:true})
}catch(e){self.postMessage({error:e.message})}
