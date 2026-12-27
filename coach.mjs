import {trial} from './district.mjs'
export const quality=r=>r.scores.reduce((a,b)=>a+b,0)/9
export function decode(title){
 const m=/^SchoolZone v3 ([0123]{9}) seed ([1-9]\d{0,5})$/.exec(title)
 return m?[m[1],Number(m[2])]:null
}
export function recommend(layout,seed,examples){
 const choices=[]
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){
  if(layout[i]===layout[j])continue
  const a=[...layout];[a[i],a[j]]=[a[j],a[i]]
  const code=a.join('')
  // Distance-weighted nearest neighbors supply a prior for the search.
  const close=examples.map(e=>({e,d:a.filter((v,k)=>v!==e.layout[k]).length})).sort((a,b)=>a.d-b.d).slice(0,7)
  let total=0,weight=0
  for(const {d,e} of close){
   const w=1/(1+d)**2
   total+=w*quality(e);weight+=w
  }
  choices.push({code,i,j,pred:total/(weight||1)})
 }
 return choices.sort((a,b)=>b.pred-a.pred).slice(0,6).map(c=>({...c,result:trial(c.code,seed)})).sort((a,b)=>quality(b.result)-quality(a.result))[0]
}
