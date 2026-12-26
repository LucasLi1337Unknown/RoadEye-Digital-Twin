import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {simulation,run} from './model.mjs'
const $=id=>document.getElementById(id),host=$('scene')
const world=new T.Scene(),cam=new T.OrthographicCamera(-40,40,40,-40,.1,500)
import {planView} from './fallback.js'
const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true})
const r=context?new T.WebGLRenderer({canvas,context}):planView()
r.setPixelRatio(Math.min(devicePixelRatio,2));host.append(r.domElement)
const orbit=new OrbitControls(cam,r.domElement)
orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=3;orbit.maxPolarAngle=1.25
function view(top=false){cam.position.set(...top?[0,140,.001]:[61,86,83]);cam.zoom=1;orbit.update();resize()}
function resize(){
 const w=host.clientWidth,h=host.clientHeight,k=35/Math.min(w,h)
 r.setSize(w,h);cam.right=w*k;cam.left=-w*k;cam.top=h*k;cam.bottom=-h*k;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(host);view()
$('topview').onclick=()=>view(true);$('reset').onclick=()=>view()
if(!context){orbit.enableRotate=false; $("topview").textContent="Zoom"; $("topview").onclick=()=>{cam.zoom=cam.zoom===1?1.6:1}; $("reset").textContent="Fit";document.querySelector("main>p").textContent="2D plan view · WebGL unavailable · Scroll to zoom · North is up · Synthetic through traffic for learning only."}
world.add(new T.HemisphereLight(0xf5fcff,0xd5d8e4,1.85))
const sun=new T.DirectionalLight(0xfff3d9,2.1);sun.position.set(45,85,25);world.add(sun)
r.shadowMap.enabled=true;sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035
const cube=new T.BoxGeometry(),leaf=new T.DodecahedronGeometry(.5),mats={}
function box(p,x,y,z,w,h,d,color,geo=cube){
 const o=new T.Mesh(geo,mats[color]??=new T.MeshLambertMaterial({color}))
 o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=h>.2;o.receiveShadow=true;p.add(o);return o
}
const lens=new T.CircleGeometry(.5,32),markers=[]
const white=0xf8f5e6,dark=0x263845,lights=[]
box(world,0,-.2,0,400,.4,400,0x465462)
for(let i=0;i<4;i++){
 const g=new T.Group();world.add(g);g.rotation.y=i*Math.PI/2
 const b=(...a)=>box(g,...a)
 b(65,.09,65,118,.18,118,0xd2d6ce)
 b(65,.2,65,112,.1,112,0x87b793)
 for(let j=0;j<15;j++){
  let x=11+j*6
  b(x,1.25,8,.32,2.5,.32,0x795942)
  b(x,3.25,8,3.5,4+j%3,3.5,[0x37916c,0x729f50,0x409776][j%3],leaf)
 }
 for(let j=0;j<5;j++)for(let k=0;k<5;k++){
  const x=19+j*17,z=19+k*17,h=5+((j*5+k*7+i*3)%11)
  if(!j&&!k){
   b(18,.28,18,16,.06,2,white);b(18,.28,18,2,.06,16,white)
   for(let a of [13,23])for(let c of [13,23])b(a,2,c,6,6,6,0x499565,leaf)
   continue
  }
  b(x,h/2,z,13,h,13,[0xe2d5be,0xbacbd4,0xf3e9d9,0xabc0ce][(j+k+i)%4])
  for(let y=2;y<h-1;y+=3){
   b(x,y,z,13.05,1.4,11,0x57798a);b(x,y,z,11,1.4,13.05,0x57798a)
  }
  b(x,h,z,13.5,.5,13.5,white);b(x+2,h+.8,z,4,1.2,3,0xa2b2bb)
 }
 for(let a of [-.14,.14])b(a,.018,55,.1,.03,86,0xf6c558)
 for(let a of [-5,5])b(a,.018,55,.13,.03,86,white)
 for(let a=-4.5;a<=4.5;a+=.9)b(a,.02,8,.48,.04,2.6,white)
 b(-2.5,.025,9.7,5,.05,.34,white)
 b(-2.5,.02,19,.22,.04,3,white)
 for(let s of [-1,1])b(-2.5+s*.34,.02,18,.23,.04,1.2,white).rotation.y=s*.65
 // Incoming traffic travels along local -Z. CircleGeometry faces +Z.
 // The approach group rotates both the road and its signal together.
 b(-6.4,2.95,9,.22,5.9,.22,dark)
 b(-4.45,5.8,9,4.1,.2,.2,dark)
 b(-2.5,5.8,9,1.05,2.72,.46,0x101b25)
 lights.push([0x22ff92,0xffbb22,0xff3333].map((color,n)=>{
  const y=4.96+n*.84
  b(-2.5,y+.38,9.32,.84,.065,.25,dark)
  const o=b(-2.5,y,9.25,.69,.69,1,dark,lens)
  o.material=new T.MeshBasicMaterial({color});return o
 }))
 // A separate map symbol is visible only in near-vertical views.
 const marker=new T.Sprite(new T.SpriteMaterial())
 marker.position.set(-2.5,7.4,9);marker.scale.set(1.25,1.25,1)
 g.add(marker);markers.push(marker)
}
const pool=new Map()
function car(n){
 const g=new T.Group();world.add(g)
 const paint=[0xf4f6fb,0xe35a43,0x3282cc,0xffb52e,0xeff2ee,0x27455e,0x14a596][n%7]
 const b=(...args)=>box(g,...args)
 b(0,.63,0,1.85,.76,4.4,paint);b(0,1.13,.12,1.69,.68,2.65,0x20394b);b(0,1.49,.15,1.66,.1,2,paint)
 for(let x of [-.72,.72]){
  b(x,.74,-2.21,.37,.2,.05,white);b(x,.74,2.21,.37,.21,.05,0xf93731)
  for(let z of [-1.42,1.42])b(x*1.18,.36,z,.28,.65,.68,0x20252d)
 }
 return g
}
let model,rows,paused=false
function start(){
 const g=+$('green').value,d=+$('demand').value
 $('ns').textContent='N–S '+g+' s';$('ew').textContent='E–W '+(52-g)+' s'
 model=simulation(g,d)
 for(let i=0;i<600;i++)model.step()
 const a=run(26,d),b=run(g,d)
 rows=[['N–S green',26+' s',g+' s'],['Arrivals',a.entered,b.entered],['Cleared',a.passed,b.passed],['Peak stopped',a.peak,b.peak],['Stopped / arrival',a.wait+' s',b.wait+' s']]
 $('report').innerHTML='<tr><th>Metric</th><th>Base</th><th>Plan</th></tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')
 $('result').textContent='Average stop time '+(a.wait===b.wait?'unchanged':Math.abs(a.wait-b.wait).toFixed(1)+' s '+(a.wait>b.wait?'lower':'higher'))+' than baseline.'
}
$('green').oninput=$('demand').onchange=$('restart').onclick=start
$('play').onclick=()=>{$('play').textContent=(paused=!paused)?'Play':'Pause'}
$('csv').onclick=()=>{
 const a=document.createElement('a');a.download='RoadEye.csv'
 a.href='data:text/csv;charset=utf-8,'+encodeURIComponent([['Synthetic 900s seed 42','Base','Plan'],['Demand',...Array(2).fill($('demand').value)],...rows].map(x=>x.join(',')).join('\n'));a.click()
}
start()
let last=performance.now(),budget=0
function frame(now){
 if(!paused)budget+=Math.min(250,now-last)*+$('speed').value
 last=now
 while(budget>=100){model.step();budget-=100}
 const active=new Set()
 model.lanes.forEach((lane,i)=>{
  const phase=model.light(i)
  lights[i].forEach((o,j)=>o.material.color.set(j===phase?[0x22ff92,0xffbb22,0xff3333][j]:0x344354))
  markers[i].visible=orbit.getPolarAngle()<.35
  markers[i].material.color.copy(lights[i][phase].material.color)
  for(const c of lane){
   if(Math.abs(c.s)>87)continue
   if(!pool.has(c.id))pool.set(c.id,car(c.id));active.add(c.id);const o=pool.get(c.id)
   o.visible=true;o.rotation.y=i*Math.PI/2
   o.position.set(-2.5,0,-c.s).applyAxisAngle(new T.Vector3(0,1,0),o.rotation.y)
  }
 })
 for(const [id,o] of pool)if(!active.has(id)){world.remove(o);pool.delete(id)}
 const s=model.stats(),t=Math.floor(s.seconds),data=model.history.slice(-60)
 $('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 $('phase').textContent=['N–S green','N–S amber',['E–W green','E–W amber','All red'][model.light(1)]][model.light(0)]
 $('q').textContent=data.at(-1);$('out').textContent=s.passed
 const max=Math.max(10,...data)
 $('chart').innerHTML='<polygon fill="#d7f4ec" stroke="#00836f" stroke-width="2" points="-2,58 '+data.map((v,i)=>i*280/59+','+(54-v*50/max)).join(' ')+' 282,58"/>'
 if(context)r.render(world,cam);else r.render(model,cam.zoom);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
