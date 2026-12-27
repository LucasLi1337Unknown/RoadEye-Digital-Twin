import {camera} from './vision.js'
const $=id=>document.getElementById(id)
export function controls(signal){
 let stop=false,start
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
 }
 requestAnimationFrame(animate)
 return camera(send,release)
}
