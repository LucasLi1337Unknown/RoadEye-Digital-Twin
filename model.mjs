// Each approach has one through lane. Distance increases toward the exit.
export function simulation(green=26, demand=1800,seed=42){
 const random=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const lanes=[[],[],[],[]], pending=[0,0,0,0], history=[]
 let tick=0,entered=0,passed=0,peak=0, stopped=0
 function light(i){
  let t=(tick/10+(i%2?60-green-4:0))%60
  let duration=i%2?52-green:green
  return t<duration?0:t<duration+3?1:2
 }
 function step(){
  let queue=0
  lanes.forEach((lane,i)=>{
   if(random()<demand*(i%2?.16:.34)/36000){pending[i]++;entered++}
   if(pending[i]&&(!lane.length||lane.at(-1).s>=-83)){
    lane.push({s:-90,v:0,id:entered*10+i+tick*100000});pending[i]--
   }
   let front=Infinity
   for(const c of lane){
    const limit=Math.min(front-6.5,light(i)&&c.s<=-12?-12:Infinity)
    const gap=Math.max(0,limit-c.s)
    c.v=Math.min(12,c.v+.24,Math.sqrt(7*gap),gap*10)
    if(c.s<12&&c.s+c.v*.1>=12)passed++
    c.s=Math.min(limit,c.s+c.v*.1)
    if(c.s<0&&c.v<.5)queue++
    front=c.s
   }
   if(lane[0]?.s>90)lane.shift()
   queue+=pending[i]
  })
  stopped+=queue;peak=Math.max(peak,queue)
  if(++tick%10===0)history.push(queue)
 }
 return {step,lanes,light,history,stats:()=>({seconds:tick/10,entered,passed,peak,wait:+(stopped/10/(entered||1)).toFixed(1)})}
}
export function run(g,d,seed){
 const m=simulation(g,d,seed)
 for(let i=0;i<9000;i++)m.step()
 return m.stats()
}
