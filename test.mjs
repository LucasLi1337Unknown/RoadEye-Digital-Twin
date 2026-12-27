import {simulation,run} from './model.mjs'
import assert from 'node:assert/strict'
for(const g of [12,26,34,40]){
 const m=simulation(g,2600)
 for(let k=0;k<9000;k++){
  assert(m.light(0)||m.light(1))
  m.step()
  for(const lane of m.lanes)for(let j=1;j<lane.length;j++)assert(lane[j-1].s-lane[j].s>=6.499)
 }
 assert.deepEqual(m.stats(),simulationStats(run(g,2600)))
}
for(const g of [26,30,34,40]){
 const trials=Array.from({length:30},(_,i)=>run(g,1800,i+1))
 const mean=k=>trials.reduce((sum,x)=>sum+x[k],0)/30
 console.log(g,mean('wait'),mean('passed'),mean('peak'),trials.filter((x,i)=>x.wait<run(26,1800,i+1).wait).length)
}
function simulationStats({flags,walkers,arms,...stats}){return stats}
import {overlap} from './crossing.mjs'
for(let kind=0;kind<4;kind++){
 const c={kind,s:-18,v:10}
 assert(overlap({x:-3.5,v:1},c,false)!==null)
 assert.equal(overlap({x:2,v:1},c,false),null)
 assert(overlap({x:3.5,v:-1},{...c,s:-2},true)!==null)
 assert.equal(overlap({x:-3.5,v:1},{...c,s:-70},false),null)
}
const base=run(34,1800),off=run(34,1800,42,0)
assert.deepEqual(off.flags,[0,0,0,0])
assert.deepEqual(simulationStats(base),simulationStats(off))
assert.equal(base.arms.reduce((a,b)=>a+b),base.flags.reduce((a,b)=>a+b))
const sim=simulation(34)
const totals=[0]
for(let j=1;j<=4;j++){for(let i=0;i<600;i++)sim.step();totals.push(sim.stats().entered)}
assert.equal(sim.demand.forecast,Math.round((totals[4]-totals[1])/3))
assert.equal(sim.demand.previous,Math.round(totals[3]/3))
console.log(base,run(26,1800))
