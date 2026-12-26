import {simulation,run} from './model.mjs'
import assert from 'node:assert/strict'
for(const g of [12,26,34,40]){
 const m=simulation(g,2600)
 for(let k=0;k<9000;k++){
  assert(m.light(0)||m.light(1))
  m.step()
  for(const lane of m.lanes)for(let j=1;j<lane.length;j++)assert(lane[j-1].s-lane[j].s>=6.499)
 }
 assert.deepEqual(m.stats(),run(g,2600))
}
for(const g of [26,30,34,40]){
 const trials=Array.from({length:30},(_,i)=>run(g,1800,i+1))
 const mean=k=>trials.reduce((sum,x)=>sum+x[k],0)/30
 console.log(g,mean('wait'),mean('passed'),mean('peak'),trials.filter((x,i)=>x.wait<run(26,1800,i+1).wait).length)
}
