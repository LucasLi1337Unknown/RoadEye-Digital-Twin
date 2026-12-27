export const sites=['Park','Homes','Shop','School'],modes=['Car','Motorcycle','Moped','E-scooter','Walker']
export const nodes=[[-32,-32],[32,-32],[-32,32],[32,32]]
export const plots=Array.from({length:9},(_,i)=>[(i%3-1)*64,(Math.floor(i/3)-1)*64])
export const adjacent=nodes.map(([x,z])=>plots.flatMap(([a,b],i)=>Math.abs(a-x)<33&&Math.abs(b-z)<33?[i]:[]))
export function xy(x,z,i){
 return [[x,z],[z,-x],[-x,-z],[-z,x]][i]
}
export const routes=Array.from({length:8},(_,i)=>{
 const dir=i%4,offset=i<4?-32:32
 return {dir,offset,stops:[-32,32].map(s=>nodes.findIndex(([x,z])=>xy(offset,-s,dir).join()===x+','+z))}
})
export const startLayout='132010212'
export function district(layout=startLayout,seed=42,manual=false){
 const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const lanes=routes.map(()=>[]),pending=routes.map(()=>[]),people=[],all=[],events=[]
 const zones=adjacent.map(ids=>ids.some(i=>layout[i]==3))
 const busy=adjacent.map(ids=>ids.reduce((n,i)=>n+[1,2,4,6][layout[i]],0))
 const stats=nodes.map(()=>({hits:0,near:0,passed:0,walk:0,queue:0}))
 let tick=0,command=-1
 const green=(j,axis)=>manual?command===axis:Math.floor((tick+j*35)%300/150)===axis&&(tick+j*35)%150<125
 function add(kind){const a={id:all.length,entry:tick,kind,hit:false,done:false,lost:false};all.push(a);return a}
 function contact(a,b,j){
  if(a.hit||b.hit)return
  events.push({j,t:tick,a:a.kind,b:b.kind})
  stats[j].hits++
  for(const p of [a,b]){
   p.hit=true;p.until=tick+12
   // Fictional arcade rule. Never an injury estimate.
   p.lost=p.kind===4&&Math.max(a.v,b.v)>=9
  }
 }
 function step(){
  tick++
  const inside=nodes.map(()=>[])
  for(let j=0;j<4;j++){
   const roll=rnd(),arm=Math.floor(rnd()*4),side=rnd()<.5?-1:1,speed=1.15+.5*rnd(),rush=rnd()<.15
   if(roll<busy[j]*.00125){
    people.push(Object.assign(add(4),{j,arm,x:side*6.2,v:speed,sign:-side,moving:false,rush,near:new Set()}))
   }
  }
  for(const p of people){
   if(p.hit||p.done)continue
   if(!p.moving)p.moving=p.rush||(manual?command===-1:green(p.j,1-p.arm%2))
   if(!p.moving)continue
   p.x+=p.sign*p.v*.1
   if(Math.abs(p.x)>6.2){p.done=true;stats[p.j].walk++}
  }
  lanes.forEach((lane,i)=>{
   const {dir,stops}=routes[i],axis=dir%2
   const roll=rnd(),kind=rnd()
   if(roll<.009+busy[stops[0]]*.00055)pending[i].push(kind<.62?0:kind<.77?1:kind<.9?2:3)
   if(pending[i].length&&(!lane.length||lane.at(-1).s>=-93)){
    lane.push(Object.assign(add(pending[i].shift()),{s:-101,v:5,passed:0,i}))
   }
   let front=Infinity
   for(const c of lane){
    if(c.hit)continue
    let limit=front-6.5,cap=[12,11,8,5][c.kind]
    for(let k=0;k<2;k++){
     const j=stops[k],d=c.s-(k*64-32)
     if(zones[j]&&d>=-28&&d<=14)cap=Math.min(cap,5)
     if(d<=-12&&!green(j,axis))limit=Math.min(limit,c.s-d-12)
     if(d>=-25&&d<=11)for(const p of people){
      if(p.j!==j||p.done||p.hit||!p.moving||p.arm%2!==axis)continue
      const inbound=p.arm===dir
      const dist=(inbound?-8:8)-d,x=inbound?-2.5:2.5
      if(dist>0&&dist<18&&Math.abs(p.x-x)<3.3){
       if(!manual&&zones[j]&&dist>=3)limit=Math.min(limit,c.s+dist-3)
       if(dist<Math.max(3,c.v*1.5)&&!p.near.has(c.id)){
        p.near.add(c.id);stats[j].near++
       }
      }
     }
    }
    const gap=Math.max(0,limit-c.s)
    c.v=Math.min(c.v+.25,Math.max(cap,c.v-.48),Math.sqrt(7*gap),gap*10)
    c.s=Math.min(limit,c.s+c.v*.1);front=c.s
    for(let k=0;k<2;k++){
     const j=stops[k],d=c.s-(k*64-32)
     if(d>=-32&&d<-10&&c.v<.5)stats[j].queue+=.1
     if(Math.abs(d)<12)inside[j].push({c,d,dir})
     if(c.passed===k&&d>12){stats[j].passed++;c.passed++}
    }
    if(c.s>101)c.done=true
   }
  })
  inside.forEach((cars,j)=>{
   for(const {c,d,dir} of cars){
    const [x,z]=xy(-2.5,-d,dir)
    for(const other of cars){
     if(other.dir%2===dir%2)continue
     const [u,w]=xy(-2.5,-other.d,other.dir)
     const dx=dir%2?Math.abs(x-u):Math.abs(z-w),dz=dir%2?Math.abs(z-w):Math.abs(x-u)
     if(dx<(c.kind?1:2.2)+(other.c.kind?.4:.92)&&dz<(other.c.kind?1:2.2)+(c.kind?.4:.92))contact(c,other.c,j)
    }
    for(const p of people){
     if(p.j!==j||p.done||!p.moving||p.arm%2!==dir%2)continue
     const sign=p.arm===dir?1:-1
     if(Math.abs(d+8*sign)<(c.kind?1.25:2.45)&&Math.abs(p.x+2.5*sign)<(c.kind?.68:1.2))contact(c,p,j)
    }
   }
  })
  for(const list of [...lanes,people])for(let i=list.length-1;i>=0;i--)if(list[i].done||list[i].until<=tick)list.splice(i,1)
 }
 function scores(){
  return plots.map((_,i)=>{
   const a=stats.filter((s,j)=>adjacent[j].includes(i))
   return Math.round(a.reduce((v,s)=>v+100*Math.exp(-(8*s.hits+1.5*s.near)/Math.max(1,s.passed+s.walk)),0)/a.length)
  })
 }
 return {step,lanes,people,stats,all,events,zones,green,scores,get tick(){return tick},set command(v){command=v},get command(){return command}}
}
export function trial(layout,seed){
 const m=district(layout,seed)
 for(let i=0;i<600;i++)m.step()
 return {layout,seed,scores:m.scores(),hits:m.events.length,passed:m.stats.reduce((n,s)=>n+s.passed,0)}
}
