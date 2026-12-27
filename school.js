import {district,sites,modes,startLayout,trial,adjacent} from './district.mjs'
import {quality,recommend,decode} from './coach.mjs'
import {draw,buildings} from './render.js'
import {controls} from './gestures.js'
const $=id=>document.getElementById(id),repo='LucasLi1337Unknown/RoadEye-Digital-Twin'
let layout=startLayout,seed=42,m,game=false,running=true,bank=0,previous=performance.now(),local=[],shared=[],suggestion,selected=1,network='Loading public trials…'
const past=[]
try{local=JSON.parse(localStorage.schoolV3||'[]').filter(e=>decode('SchoolZone v3 '+e.layout+' seed '+e.seed)).slice(-60).map(e=>trial(e.layout,e.seed))}catch{local=[]}
function save(){try{localStorage.schoolV3=JSON.stringify(local.map(({layout,seed})=>({layout,seed})))}catch{}}
function counts(){
 $('learned').textContent=local.length+' local trials · '+network
}
async function load(){
 try{
  const response=await fetch('https://api.github.com/repos/'+repo+'/issues?state=all&per_page=100')
  if(!response.ok)throw Error()
  const seen=new Set()
  for(const issue of await response.json()){
   const sample=decode(issue.title)
   if(!sample||issue.pull_request||seen.has(issue.title))continue
   seen.add(issue.title);shared.push(trial(...sample))
   if(shared.length===24)break
   await new Promise(r=>setTimeout(r,10))
  }
  network=shared.length+' public trials'
 }catch{network='Public feed offline · local only'}
 counts()
 if(!game&&m.tick===600)coach()
}
function grid(){
 const scores=m.scores()
 $('grid').innerHTML=[...layout].map((v,i)=>'<button data-i="'+i+'" class="'+(i===selected?'chosen':'')+'">'+(i+1)+' · '+sites[v]+'<b style="color:'+(scores[i]<80?'#b45514':'#007468')+'">'+(m.tick>=300?scores[i]:'—')+'</b></button>').join('')
 $('undo').disabled=!past.length
}
function reset(){
 m=district(layout,seed,game);buildings(layout);bank=0;running=!game
 $('pause').textContent='Pause';$('pause').disabled=game;$('speed').disabled=game
 $('begin').textContent='Start 60 s';$('begin').disabled=false;$('order').textContent='Hold'
 $('share').hidden=true;$('apply').disabled=true;$('coach').textContent='Complete one simulated minute to compare alternative layouts.'
 $('note').textContent='Seed '+seed+' · '+m.zones.filter(Boolean).length+' school junctions. Scores start at 30 s. School approaches slow to 5 m/s.'
 grid();counts();update()
}
function change(code){
 if(code!==layout){past.push(layout);layout=code}
 reset()
}
$('grid').onclick=e=>{
 const button=e.target.closest('button');if(!button)return
 selected=Number(button.dataset.i)
 change(layout.slice(0,selected)+$('type').selectedIndex+layout.slice(selected+1))
}
$('undo').onclick=()=>{layout=past.pop()||layout;reset()}
$('again').onclick=()=>{seed=1+Math.floor(Math.random()*999999);reset()}
$('reset').onclick=reset
$('pause').onclick=()=>{if(m.tick===600)return reset();running=!running;$('pause').textContent=running?'Pause':'Resume'}
$('finish').onclick=()=>{if(m.tick===600)return;while(m.tick<600)m.step();finish()}
function coach(){
 const examples=[...new Map([...shared,...local].map(e=>[e.layout+':'+e.seed,e])).values()]
 const score=quality({scores:m.scores()})
 suggestion=recommend(layout,seed,examples)
 $('apply').disabled=!suggestion
 $('coach').textContent='Mean '+score.toFixed(1)+'/100. '+(!suggestion?'Add another building type to compare swaps.':
 'Swap plots '+(suggestion.i+1)+' and '+(suggestion.j+1)+' → '+quality(suggestion.result).toFixed(1)+'/100 in a same-seed replay. '+(quality(suggestion.result)>score?'Try it on another seed too.':'No tested swap scored higher. Keep this layout for now.'))
}
$('apply').onclick=()=>change(suggestion.code)
$('clear').onclick=()=>{local=[];save();counts();if(m.tick===600&&!game)coach()}
function finish(){
 running=false;update()
 if(game)return result()
 grid();$('pause').textContent='Replay'
 local=local.filter(e=>e.layout!==layout||e.seed!==seed).slice(-59)
 local.push({layout,seed,scores:m.scores()});save();counts();coach()
 $('share').hidden=false
 $('share').href='https://github.com/'+repo+'/issues/new?title='+encodeURIComponent('SchoolZone v3 '+layout+' seed '+seed)+'&body='+encodeURIComponent('Public simulation training example. Replay this layout and seed using the SchoolZone v3 engine.')
 $('note').textContent='Seed '+seed+' · '+m.events.length+' contacts · '+m.stats.reduce((a,s)=>a+s.near,0)+' close approaches. Lowest plot '+(m.scores().indexOf(Math.min(...m.scores()))+1)+'.'
}
function signal(value){
 if(!game)return
 $('order').textContent=['Hold','North–south','East–west'][value+1]
 if(running)m.command=value
}
const disable=controls(signal)
function mode(value){
 game=value;$('game').hidden=!game;$('builder').hidden=game
 $('play').classList.toggle('active',game);$('edit').classList.toggle('active',!game)
 if(!game)disable()
 reset()
}
$('edit').onclick=()=>mode(false);$('play').onclick=()=>mode(true)
$('begin').onclick=()=>{reset();running=true;previous=performance.now();$('begin').disabled=true}
$('ns').onclick=()=>signal(0);$('ew').onclick=()=>signal(1);$('stop').onclick=()=>signal(-1)
window.onkeydown=e=>{
 if(!game||!running||e.target.tagName==='SELECT')return
 const v={ArrowUp:0,ArrowDown:0,ArrowLeft:1,ArrowRight:1,' ':-1}[e.key]
 if(v!==undefined){e.preventDefault();signal(v)}
}
function result(){
 disable();$('begin').disabled=false
 const cars=m.all.filter(a=>a.kind!==4),eligible=cars.filter(a=>a.hit||a.passed||a.entry<=450)
 const clear=eligible.filter(a=>!a.hit&&a.passed).length
 const hit=m.all.filter(a=>a.hit).length,lost=m.all.filter(a=>a.lost).length
 const walkers=m.all.filter(a=>a.kind===4&&(a.entry<=450||a.done||a.hit))
 const walkPct=walkers.length?Math.round(100*walkers.filter(a=>a.done).length/walkers.length):0
 const pct=Math.round(100*clear/Math.max(1,eligible.length)),score=Math.max(0,Math.round(.75*pct+.25*walkPct)-4*m.events.length-8*lost)
 $('title').textContent='Officer report · '+score+'/100'
 $('summary').innerHTML='<b>'+pct+'% cleared without contact · '+clear+' of '+eligible.length+' eligible vehicles · '+walkPct+'% of eligible walkers finished</b><p>'+m.events.length+' collisions · '+hit+' participants involved · '+(m.all.length-lost)+' lives retained · '+lost+' fictional fatalities</p><table><tr><th>Type</th><th>Entered</th><th>Clear</th><th>Hit</th><th>Pending</th></tr>'+modes.map((name,i)=>{
  const a=m.all.filter(p=>p.kind===i),h=a.filter(p=>p.hit).length,c=a.filter(p=>!p.hit&&(i===4?p.done:p.passed)).length
  return '<tr><td>'+name+'</td><td>'+a.length+'</td><td>'+c+'</td><td>'+h+'</td><td>'+(a.length-c-h)+'</td></tr>'
 }).join('')+'</table><p>Clear = crossed at least one junction or finished walking without contact. One fictional life per entrant. Walker contact at 9 m/s or more costs a game life. No medical estimates. Eligible = entered by 45 s or cleared or hit. Grade = 75% vehicle clearance + 25% walker completion − 4 per collision − 8 per lost life, minimum 0.</p>'
 $('feedback').textContent=m.events.length?'Review junction '+ 'ABCD'[m.events[0].j]+' at '+(m.events[0].t/10).toFixed(1)+' s. Try a longer hold between releases to clear the crossing.':walkPct<40?'Too few pedestrians finished. Schedule longer stop intervals and wait for crossings to clear.':pct<60?'No contacts recorded. Alternate releases to serve more of the waiting approaches.':'Good separation between movements. Compare your next round on the same layout.'
 $('report').showModal()
}
$('close').onclick=()=>$('report').close()
$('retry').onclick=()=>{$('report').close();$('begin').click()}
function update(){
 $('progress').value=m.tick
 $('clock').textContent=((game?600-m.tick:m.tick)/10).toFixed(1)+' s'
 $('status').textContent=m.stats.reduce((a,s)=>a+s.passed,0)+' passes · '+m.events.length+' contacts'
 $('notice').textContent=game?(running?['STOP','N–S','E–W'][m.command+1]:'Officer mode'):'Seed '+seed+' · '+m.zones.filter(Boolean).length+' school junctions'
}
function frame(now){
 if(running&&!document.hidden){
  bank+=Math.max(0,now-previous)*(game?1:parseInt($('speed').value))
  while(bank>=100&&m.tick<600){m.step();bank-=100;if(!game&&m.tick%50===0)grid()}
  if(m.tick===600)finish()
  update()
 }
 previous=now;draw(m,layout);requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>previous=performance.now())
reset();load();requestAnimationFrame(frame)
