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
import {names,arms} from './crossing.mjs'
const walkers=new Map()
function drawWalkers(){
 const current=new Set(model.walk.people)
 for(const [p,g] of walkers)if(!current.has(p)){world.remove(g);walkers.delete(p)}
 for(const p of current){
  if(!walkers.has(p)){
   const g=new T.Group()
   box(g,0,1.65,0,.52,.52,.52,0xffd5ad,leaf)
   box(g,0,1,0,.63,.84,.48,0x1774ec)
   for(const x of [-.17,.17])box(g,x,.35,0,.22,.7,.26,dark)
   box(g,0,.09,0,1.65,.08,1.65,0xff6000,leaf)
   walkers.set(p,g);world.add(g)
  }
  const g=walkers.get(p)
  g.children[4].visible=p.warn
  g.rotation.y=p.arm*Math.PI/2
  g.position.set(p.x,0,8).applyAxisAngle(new T.Vector3(0,1,0),g.rotation.y)
 }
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
let model,rows,paused=false
function start(){
 dirty=true
 const g=+$('green').value,d=+$('demand').value
 $('ns').textContent='N–S '+g+' s';$('ew').textContent='E–W '+(52-g)+' s'
 const args=[42,+$('volume').value,+$('early').value]
 model=simulation(g,d,...args)
 $('next').disabled=!args[1]
 notice=''
 for(const o of pool.values())world.remove(o)
 pool.clear()
 for(let i=0;i<600;i++)model.step()
 const a=run(26,d,...args),b=run(g,d,...args)
 rows=[['N–S green',26+' s',g+' s'],['Arrivals',a.entered,b.entered],['Cleared',a.passed,b.passed],['Peak stopped',a.peak,b.peak],['Stopped / arrival',a.wait+' s',b.wait+' s']]
 rows.push(['Walk arrivals',a.walkers,b.walkers],...names.map((name,i)=>[name+' flags',a.flags[i],b.flags[i]]),...arms.map((name,i)=>[name+' crossing',a.arms[i],b.arms[i]]))
 $('report').innerHTML='<tr><th>Metric</th><th>Base</th><th>Plan</th></tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')
 $('result').textContent='Average stop time '+(a.wait===b.wait?'unchanged':Math.abs(a.wait-b.wait).toFixed(1)+' s '+(a.wait>b.wait?'lower':'higher'))+' than baseline.'
}
$('green').oninput=$('demand').onchange=$('restart').onclick=start
$('play').onclick=()=>{$('play').textContent=(paused=!paused)?'Play':'Pause'}
$('csv').onclick=()=>{
 const a=document.createElement('a');a.download='RoadEye.csv'
 a.href='data:text/csv;charset=utf-8,'+encodeURIComponent([['Synthetic 900s seed 42','Base','Plan'],['Pedestrians per h',...Array(2).fill($('volume').value)],['Immediate fraction',...Array(2).fill($('early').value)],['Demand',...Array(2).fill($('demand').value)],...rows].map(x=>x.join(',')).join('\n'));a.click()
}
let dirty=true
orbit.addEventListener("change",()=>dirty=true)
new ResizeObserver(()=>dirty=true).observe(host)
let notice=''
$('volume').onchange=$('early').onchange=start
$('next').onclick=()=>{
 dirty=true
 paused=true;$('play').textContent='Play'
 let n=0
 do{model.step();n++}while(n<9000&&(!model.walk.alerts.length||model.walk.last.time<model.stats().seconds-.11))
 notice=model.walk.alerts.length?'':'No alert found in the next 15 min.'
}
function dashboard(){
 const {forecast,previous,actual,minutes,peak}=model.demand
 $('forecast').textContent=forecast+' arrivals · '+peak+' peak stopped'
 $('accuracy').textContent='Mean of last '+minutes.length+' complete min. '+(previous===null?'First check at 2:00.':'Last forecast '+previous+' vs '+actual+' arrivals observed.')
 const w=model.walk,e=w.alerts[0]
 $('alert').className=e?'hot':''
 $('alert').textContent=e?arms[e.arm]+' crossing · '+names[e.kind]+' · possible overlap in '+e.eta.toFixed(1)+' s':notice||('No current flag · '+w.people.length+' crossing · '+w.waiting.length+' waiting')
 $('key').innerHTML=e?'⚠ '+arms[e.arm]+' · '+names[e.kind]+' · '+e.eta.toFixed(1)+' s':'Blue walkers · Orange alert'
}
start()
let last=performance.now(),budget=0
function frame(now){
 if(paused&&!dirty){last=now;requestAnimationFrame(frame);return}dirty=false
 if(!paused)notice=""
 if(!paused)budget+=Math.min(250,now-last)*+$('speed').value
 last=now
 while(budget>=100){model.step();budget-=100}
 dashboard();drawWalkers()
 const active=new Set()
 model.lanes.forEach((lane,i)=>{
  const phase=model.light(i)
  lights[i].forEach((o,j)=>o.material.color.set(j===phase?[0x22ff92,0xffbb22,0xff3333][j]:0x344354))
  markers[i].visible=orbit.getPolarAngle()<.35
  markers[i].material.color.copy(lights[i][phase].material.color)
  for(const c of lane){
   if(Math.abs(c.s)>87)continue
   if(!pool.has(c.id))pool.set(c.id,car(c.id,c.kind));active.add(c.id);const o=pool.get(c.id)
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
