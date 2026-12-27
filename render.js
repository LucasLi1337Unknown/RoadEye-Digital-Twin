import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {nodes,plots,sites,routes,xy} from './district.mjs'
const $=id=>document.getElementById(id),host=$('scene')
const world=new T.Scene(),cam=new T.OrthographicCamera(-100,100,100,-100,.1,900)
const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true})
const r=context?new T.WebGLRenderer({canvas,context}):null
host.append(canvas)
const orbit=new OrbitControls(cam,canvas)
orbit.enablePan=false;orbit.minZoom=.6;orbit.maxZoom=10;orbit.maxPolarAngle=1.32
let width,height,scale,flat=false,tracks=false
function view(){
 const [x,z]=nodes[+$('focus').value]||[0,0]
 orbit.target.set(x,0,z);cam.position.set(x+(flat?0:85),175,z+(flat?.001:135))
 cam.zoom=x?3.6:1;orbit.update()
}
function resize(){
 width=host.clientWidth;height=host.clientHeight;scale=162/Math.min(width,height)
 if(r)r.setSize(width,height);else{canvas.width=width;canvas.height=height}
 cam.right=width*scale/2;cam.left=-cam.right;cam.top=height*scale/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(host);resize();view()
$('focus').onchange=view;$('top').onclick=()=>{flat=true;view()};$('iso').onclick=()=>{flat=false;view()}
$('track').onclick=()=>{$('track').classList.toggle('active',tracks=!tracks)}
if(!context){orbit.enableRotate=false;$('iso').hidden=true;$('top').textContent='Fit 2D'}
world.background=new T.Color(0xcddfdf)
world.add(new T.HemisphereLight(0xf5fcff,0xd5d8e4,1.85))
const sun=new T.DirectionalLight(0xfff3d9,2.1);sun.position.set(45,85,25);world.add(sun)
const cube=new T.BoxGeometry(),leaf=new T.DodecahedronGeometry(.5),mats={}
function box(p,x,y,z,w,h,d,color,geo=cube){
 const o=new T.Mesh(geo,mats[color]??=new T.MeshLambertMaterial({color}))
 o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=h>.2;o.receiveShadow=true;p.add(o);return o
}
function car(n,kind){
 const g=new T.Group();world.add(g)
 const paint=[0xf4f6fb,0xe35a43,0x3282cc,0xffb52e,0xeff2ee,0x27455e,0x14a596][n%7]
 const b=(...args)=>box(g,...args)
 if(kind){
  const shade=[0,0xff643b,0xffca2a,0x26e1cb][kind]
  const size=[0,1,.8,.6][kind]
  for(const z of [-size,size])b(0,.31,z,.32,.59,.59,dark,leaf)
  b(0,.48,0,.49,kind===3?.12:.5,2*size,shade)
  b(0,1,0,.48,.81,.47,shade);b(0,1.6,0,.55,.55,.55,dark,leaf)
  b(0,.86,-size,.1,1,.1,dark);b(0,1.3,-size,.72,.09,.1,dark)
  return g
 }
 b(0,.63,0,1.85,.76,4.4,paint);b(0,1.13,.12,1.69,.68,2.65,0x20394b);b(0,1.49,.15,1.66,.1,2,paint)
 for(let x of [-.72,.72]){
  b(x,.74,-2.21,.37,.2,.05,white);b(x,.74,2.21,.37,.21,.05,0xf93731)
  for(let z of [-1.42,1.42])b(x*1.18,.36,z,.28,.65,.68,0x20252d)
 }
 return g
}
const white=0xfff9eb,dark=0x243a48,lens=new T.CircleGeometry(.5,24)
const board=new T.Group(),heads=[],plots3=[],signs=[],labels={},actors=new Map()
world.add(board)
function group(p,x=0,z=0,i=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=i*Math.PI/2;p.add(g);return g}
function label(g,text,x,y,z,w,h,fill='#ffdf64'){
 const id=text+fill
 if(!labels[id]){
  const c=document.createElement('canvas');c.width=512;c.height=160
  const ctx=c.getContext('2d');ctx.fillStyle=fill;ctx.fillRect(0,0,512,160)
  ctx.fillStyle='#122e40';ctx.textAlign='center';ctx.font='bold 62px Arial'
  const lines=text.split('|');lines.forEach((s,i)=>ctx.fillText(s,256,lines.length===1?104:66+i*70,490))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  labels[id]=new T.MeshBasicMaterial({map})
 }
 const o=new T.Mesh(panel,labels[id]);o.scale.set(w,h,1);o.position.set(x,y,z);g.add(o);return o
}
const panel=new T.PlaneGeometry()
box(board,0,-.25,0,192,.5,192,0x94bf97)
for(const x of [-32,32])for(let i=0;i<2;i++){
 const g=group(board,...xy(x,0,i),i)
 box(g,0,.03,0,13,.06,192,0x455767)
 for(let a of [-1,1]){
  box(g,7.55*a,.08,0,2,.14,192,0xdedccb)
  for(const [z,l] of [[-70,52],[0,40],[70,52]]){
   box(g,.16*a,.11,z,.12,.04,l,0xffce60)
   box(g,5.15*a,.11,z,.13,.04,l,white)
  }
 }
}
nodes.forEach(([x,z],j)=>{
 box(board,x,.16,z,13,.02,13,0x455767)
 for(let i=0;i<4;i++){
  const g=group(board,x,z,i),b=(...a)=>box(g,...a)
  for(let n=-5;n<=5;n++)b(n,.19,8,.52,.03,2.2,white)
  b(-2.6,.19,9.65,5.2,.03,.3,white)
  b(-6.4,2.95,9,.22,5.9,.22,dark);b(-4.45,5.8,9,4.1,.2,.2,dark)
  b(-2.5,5.8,9,1.05,2.72,.46,0x101b25)
  const bulbs=[0,1,2].map(n=>{
   const o=b(-2.5,4.96+n*.84,9.25,.7,.7,1,dark,lens);o.material=new T.MeshBasicMaterial();return o
  })
  const marker=new T.Sprite(new T.SpriteMaterial());marker.scale.set(1.6,1.6,1);marker.position.set(-2.5,7.5,9);g.add(marker)
  heads.push({j,i,bulbs,marker})
  const sign=group(g,-8,23)
  box(sign,0,2,0,.18,4,.18,dark);box(sign,0,4,0,5.2,2.35,.15,dark)
  label(sign,'SCHOOL ZONE|WATCH FOR CHILDREN',0,4,.09,5,2.2)
  label(sign,'SCHOOL',5.5,.2,0,4.8,2.8).rotation.x=-Math.PI/2
  signs.push({sign,j})
 }
})
function tree(g,x,z){
 box(g,x,1.4,z,.45,2.8,.45,0x805b42)
 box(g,x,4,z,4.8,6,4.8,(x+z)%3?0x36926d:0x659e51,leaf)
}
plots.forEach(([x,z],i)=>{
 const g=group(board,x,z)
 box(g,0,.09,0,43,.17,43,0xb7d39a)
 for(let a=-18;a<=18;a+=6){tree(g,a,-20);tree(g,20,a)}
 for(const a of [-1,1])box(g,0,.2,17*a,42,.08,2,white)
 plots3.push(g)
})
// Static geometry is drawn in batches. Leave dynamic signals and buildings separate.
board.updateMatrixWorld(true)
const batches=new Map()
board.traverse(o=>{
 if(!o.isMesh||o.geometry!==cube&&o.geometry!==leaf)return
 if(o.parent!==board&&o.parent.parent!==board)return
 const key=o.geometry.uuid+o.material.uuid
 if(!batches.has(key))batches.set(key,[])
 batches.get(key).push(o)
})
for(const list of batches.values()){
 const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
 list.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
 board.add(batch)
}
for(const route of routes){
 const g=group(board,...xy(route.offset,0,route.dir),route.dir)
 for(const side of [-1,1])box(g,6.4*side,2.5,94,.8,5,5,dark)
 box(g,0,5,94,14,1,6,dark)
 box(g,0,5.55,94,13,.2,5,white)
}
const blocks=[]
export function buildings(layout){
 blocks.forEach(g=>g.parent.remove(g));blocks.length=0
 plots3.forEach((plot,i)=>{
  const g=group(plot),k=+layout[i];blocks.push(g)
  const b=(...a)=>box(g,...a)
  b(0,.22,0,34,.1,31,k?0xe2ddcc:0x78b58a)
  if(k===0){
   for(let x of [-12,-5,5,12])for(let z of [-9,9])tree(g,x,z)
   b(0,.31,0,26,.1,5,0x65b9cc)
  }else{
   for(const x of k===1?[-9,8]:[0]){
    const w=k===1?12:30,h=[0,x<0?13:18,5,9][k],z=k===3?-7:0
    b(x,h/2,z,w,h,13,[0,0xb4cbd5,0xf9e2bc,0xe5a06a][k])
    for(let y=2;y<h;y+=3){
     b(x,y,z,w-1,1.55,13.1,0x466379)
     b(x,y,z,w+.1,1.55,11,0x466379)
    }
    b(x,h,z,w+1,.6,14,white)
    b(x+2,h+.8,z,4,1.2,3,0x99aeb2)
    if(k===2)for(let n=-7;n<=7;n++)b(2*n,3.6,7.5,2,.48,2.5,n%2?white:0xd75b44)
    if(k===3){
     b(0,5,0,8,10,3,0xf5d390);b(0,2,1.7,4,4,.3,dark)
     label(g,'SCHOOL',0,7,1.6,7,2.5)
     b(0,.32,9,21,.1,11,0x34968b)
     for(const a of [-1,1])b(a*9,.4,9,.15,.1,9,white)
     b(0,.4,9,.16,.1,11,white)
    }
   }
  }
  label(g,(i+1)+'  '+sites[k].toUpperCase(),0,.42,19,15,4,k===3?'#ffdb62':'#f8fcf9').rotation.x=-Math.PI/2
 })
}
function walker(){
 const g=group(world)
 box(g,0,1.63,0,.47,.48,.45,0xffc699,leaf)
 box(g,0,1.1,0,.54,.65,.34,0x1169bb)
 box(g,0,1.18,.21,.42,.5,.21,0xff9c22)
 g.limbs=[]
 for(const side of [-1,1])for(const arm of [true,false]){
  const limb=group(g,side*(arm?.36:.15));limb.position.y=arm?1.35:.83
  box(limb,0,-.34,0,.17,.7,.19,arm?0x2189df:dark)
  box(limb,0,-.7,-.05,.17,.17,arm?.18:.34,arm?0xffc699:0x162137)
  g.limbs.push(limb)
 }
 return g
}
function drawActor(a,x,z,rotation,time){
 let o=actors.get(a)
 if(!o){o=a.kind===4?walker():car(a.id,a.kind);actors.set(a,o)}
 o.position.set(x,.18,z);o.rotation.y=rotation
 if(o.limbs){
  const swing=a.moving?Math.sin(time*a.v*.59):0
  o.limbs.forEach((l,i)=>l.rotation.x=[.58,-.62,-.58,.62][i]*swing)
  o.position.y+=.045*Math.abs(swing)
 }
 if(tracks||a.hit){
  if(!o.path)o.path=box(o,0,.1,0,.2,.08,1,0x1ceacc)
  o.path.visible=true
  const len=a.hit?2:a.moving===false?0:a.v*1.4
  o.path.scale.set(a.hit?3:.23,.12,len);o.path.position.z=-len/2
  o.path.material=mats[a.hit?0xff4931:0x1ceacc]??=new T.MeshBasicMaterial({color:a.hit?0xff4931:0x1ceacc})
 }else if(o.path)o.path.visible=false
}
const ctx=r?null:canvas.getContext('2d')
export function draw(m,layout){
 const alive=new Set()
 if(ctx){
  const k=cam.zoom/scale
  ctx.setTransform(k,0,0,k,width/2-orbit.target.x*k,height/2-orbit.target.z*k)
  ctx.fillStyle='#bad5b4';ctx.fillRect(-500,-500,1000,1000)
  ctx.fillStyle='#415668'
  for(let x of [-32,32]){ctx.fillRect(x-6,-96,12,192);ctx.fillRect(-96,x-6,192,12)}
  plots.forEach(([x,z],i)=>{
   ctx.fillStyle=['#69ac82','#94aaba','#e8c5ac','#ffda72'][layout[i]];ctx.fillRect(x-18,z-15,36,30)
   ctx.fillStyle='#173245';ctx.textAlign='center';ctx.font='bold 4px Arial';ctx.fillText((i+1)+' '+sites[layout[i]],x,z)
  })
 }
 for(const {j,i,bulbs,marker} of heads){
  const go=m.green(j,i%2),color=go?0x25f693:0xff3838
  if(ctx){
   ctx.save();ctx.translate(...nodes[j]);ctx.rotate(-i*Math.PI/2)
   ctx.fillStyle='white';for(let n=-5;n<=5;n++)ctx.fillRect(n,7,.5,2)
   ctx.fillStyle=go?'#25f693':'#ff3838';ctx.fillRect(-7,9,2,2)
   if(m.zones[j]){ctx.fillStyle='#ffdb62';ctx.font='bold 1.2px Arial';ctx.fillText('SCHOOL',-2.5,22)}
   ctx.restore()
  }else{
   bulbs.forEach((o,n)=>o.material.color.set(n===(go?0:2)?color:0x344354))
   marker.visible=orbit.getPolarAngle()<.55;marker.material.color.set(color)
  }
 }
 for(const {sign,j} of signs)sign.visible=m.zones[j]
 function show(a,x,z,rot){
  alive.add(a)
  if(!ctx)return drawActor(a,x,z,rot,m.tick)
  ctx.save();ctx.translate(x,z);ctx.rotate(-rot)
  if(tracks&&a.moving!==false){ctx.fillStyle='cyan';ctx.fillRect(0,-a.v*1.4,.22,a.v*1.4)}
  ctx.fillStyle=a.hit?'red':['white','#ff7436','#ffe457','#16edc3','#1681ff'][a.kind]
  const w=a.kind?1.2:2,h=a.kind===4?1.4:a.kind?2:4.4
  ctx.fillRect(-w/2,-h/2,w,h);ctx.restore()
 }
 m.lanes.forEach((lane,i)=>{const {offset,dir}=routes[i];for(const c of lane)if(Math.abs(c.s)<96)show(c,...xy(offset-2.5,-c.s,dir),dir*Math.PI/2)})
 for(const p of m.people){
  const [x,z]=xy(p.x,8,p.arm),[u,v]=nodes[p.j]
  show(p,u+x,v+z,(p.arm-p.sign)*Math.PI/2)
 }
 for(const [a,o] of actors)if(!alive.has(a)){world.remove(o);actors.delete(a)}
 if(r)r.render(world,cam)
}
