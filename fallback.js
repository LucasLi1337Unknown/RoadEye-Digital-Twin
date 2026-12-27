// Canvas plan view shares the simulation clock and lane coordinates with WebGL.
export function planView(){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d')
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function render(m,zoom){
  const {width:w,height:h}=domElement,k=Math.min(w,h)*zoom/70
  ctx.setTransform(k,0,0,k,w/2,h/2)
  rect(-300,-300,600,600,'#3e505f')
  for(let i=0;i<4;i++){
   ctx.save();ctx.rotate(-i*Math.PI/2)
   rect(6,6,240,240,'#dadfda');rect(9,9,240,240,'#99c7a7')
   for(let x=13;x<120;x+=18)for(let y=13;y<120;y+=18){
    if(x===13&&y===13)continue
    rect(x+1,y+1,14,14,'#6f9c8b');rect(x,y,14,14,'#f3ead9')
    rect(x+2,y+2,10,10,'#ded8cb');rect(x+4,y+4,4,3,'#a5b8bf')
   }
   for(let x=13;x<120;x+=6){
    ctx.beginPath();ctx.arc(x,9,2,0,Math.PI*2);ctx.fillStyle='#388367';ctx.fill()
   }
   for(let s of [-1,1]){
    rect(s*.18,12,.12,200,'#fed16b');rect(s*5,10,.15,200,'white')
   }
   for(let x=-4.5;x<=4.5;x++)rect(x,7,.55,2,'white')
   rect(-5,9.6,5,.3,'white')
   rect(-8,9,2.8,3,'#142432')
   rect(-7.6,9.5,2,2,['#36ef9b','#ffc043','#ff4747'][m.light(i)])
   for(const c of m.lanes[i]){
    if(c.kind){
     rect(-3,-c.s-1,.98,2,['','#ff643b','#ffca2a','#26e1cb'][c.kind])
     rect(-2.8,-c.s-.3,.6,.6,'#162e40');continue
    }
    rect(-3.45,-c.s-2.2,1.9,4.4,['#fff','#ff845c','#66bbff','#ffda71'][c.id%4])
    rect(-3.25,-c.s-1.3,1.5,.8,'#1f3448');rect(-3.25,-c.s+.8,1.5,.6,'#1f3448')
   }
   for(const p of m.walk.people)if(p.arm===i){
    ctx.beginPath();ctx.arc(p.x,8,p.warn?1:.68,0,Math.PI*2)
    ctx.fillStyle=p.warn?'#ff6000':'#1373ed';ctx.fill()
   }
   ctx.restore()
  }
 }
 return {domElement,render,shadowMap:{},setPixelRatio(){},setSize(w,h){domElement.width=w;domElement.height=h}}
}
