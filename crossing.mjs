export const names=['Car','Motorcycle','Moped','E-scooter']
export const speeds=[12,11,8,5]
export const arms=['South','East','North','West']
// Intersect the time intervals occupied on each axis over a 3 s horizon.
export function overlap(p,c,outbound){
 if(c.v<.2)return null
 const dx=(outbound?2.5:-2.5)-p.x
 const ds=(outbound?8:-8)-c.s
 const width=[1.3,.8,.75,.65][c.kind],length=[2.55,1.45,1.3,1][c.kind]
 const tx=dx/p.v,span=width/Math.abs(p.v)
 const begin=Math.max(0,tx-span,(ds-length)/c.v)
 return begin<=Math.min(3,tx+span,(ds+length)/c.v)?begin:null
}
export function crossings(seed,volume,early){
 let state=seed^91721
 const random=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
 const people=[],counts=[0,0,0,0],byArm=[0,0,0,0],waiting=[],alerts=[]
 let entered=0,last=null
 function step(tick,lanes,light){
  if(random()<volume/36000){
   const dir=random()<.5?1:-1
   waiting.push({arm:Math.floor(random()*4),x:-6*dir,v:dir*(1+random()*.65),early:random()<early,seen:new Set()})
   entered++
  }
  for(let j=waiting.length-1;j>=0;j--){
   const p=waiting[j]
   if(p.early||light(p.arm+1)===0)people.push(...waiting.splice(j,1))
  }
  alerts.length=0
  for(let j=people.length-1;j>=0;j--){
   const p=people[j]
   p.x+=p.v/10;p.warn=false
   if(Math.abs(p.x)>6){people.splice(j,1);continue}
   for(const out of [false,true])for(const c of lanes[(p.arm+(out?2:0))%4]){
    // Suppress approaches still behind a closed stop line.
    if(!out&&c.s<=-12&&light(p.arm)!==0)continue
    const eta=overlap(p,c,out)
    if(eta===null)continue
    p.warn=true
    const event={arm:p.arm,kind:c.kind,eta,time:tick/10}
    alerts.push(event)
    if(!p.seen.has(c.id)){
     p.seen.add(c.id);counts[c.kind]++;byArm[p.arm]++;last=event
    }
   }
  }
  alerts.sort((a,b)=>a.eta-b.eta)
 }
 return {people,waiting,alerts,counts,byArm,step,get last(){return last},get entered(){return entered}}
}
