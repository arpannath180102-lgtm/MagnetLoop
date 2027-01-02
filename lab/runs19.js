const plant=require('./plant16'),{economics17}=require('./finance17'),{impact18}=require('./environment18');
const cases=JSON.parse(require('fs').readFileSync(0,'utf8'));
const results=cases.map(({plant:p,finance:c,environment:e,point})=>
 [3.60,2.18].map(ch=>[0,1,2].map(mode=>{
  const r=impact18(plant,economics17,p,point,mode,c,{...e,ch,grid:.710});
  return [r.eligible,r.msp,r.gwp,r.product,r.reason];
 })));
process.stdout.write(JSON.stringify(results));
// Recount the matched comparisons independently of Python's summary.
const assert=require('assert/strict');
for(const j of [0,1]){
 const totals=[[0,0],[0,0]];
 for(const draw of results){
  const acid=draw[j][2];
  if(!acid[0])continue;
  for(const m of [0,1]){
   const route=draw[j][m];
   if(!route[0])continue;
   totals[m][0]++;
   if(Math.max(route[1]/acid[1],route[2]/acid[2])<1)totals[m][1]++;
  }
 }
 assert.deepEqual(totals,[[802,j===0?16:31],[958,0]]);
}
