// Independent uniform scenarios. Common rows across all six replacement policies.
function risk13(campaign,points,ranges,floor,target,seed,N=4096){
  let state=seed>>>0;
  function uniform(){
    state=(state+0x6D2B79F5)>>>0;
    let t=Math.imul(state^(state>>>15),1|state);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  const sample=()=>ranges.map(([lo,hi])=>lo+(hi-lo)*uniform());
  const pairs=Array.from({length:N},()=>[sample(),sample()]);
  const schedules=[];
  for(let n=1;n<=6;n++){
    function evaluate([loss,carry,offset,price,wash,carbon,rinse]){
      const r=campaign(points,n,loss/100,carry/100,price,wash,offset);
      return [r.yieldPct,r.solvent,r.unit,(carbon*r.solvent+rinse*(60-60/n))/r.delivered];
    }
    const base=[],sq=ranges.map(()=>[0,0,0,0]);
    for(const [a,b] of pairs){
      const y=evaluate(a); base.push(y);
      for(let j=0;j<a.length;j++){
        const mixed=a.slice(); mixed[j]=b[j];
        const z=evaluate(mixed);
        for(let k=0;k<4;k++)sq[j][k]+=(z[k]-y[k])**2;
      }
    }
    const avg=[],q05=[],q95=[],variance=[];
    for(let k=0;k<4;k++){
      const v=base.map(y=>y[k]).sort((a,b)=>a-b);
      const mean=v.reduce((s,x)=>s+x,0)/N;
      avg.push(mean);q05.push(v[Math.ceil(N*.05)-1]);q95.push(v[Math.ceil(N*.95)-1]);
      variance.push(v[0]===v[N-1]?0:v.reduce((s,x)=>s+(x-mean)**2,0)/(N-1));
    }
    const effects=sq.map(row=>row.map((x,k)=>variance[k]?x/(2*N*variance[k]):null));
    const pass=100*base.filter(y=>y[0]>=floor).length/N;
    schedules.push({n,avg,q05,q95,effects,pass,eligible:pass>=target});
  }
  const eligible=schedules.filter(x=>x.eligible);
  const objectives=x=>[-x.avg[0],...x.avg.slice(1)];
  for(const x of schedules){
    const u=objectives(x);
    x.front=x.eligible&&!eligible.some(y=>{
      const v=objectives(y);
      return v.every((a,i)=>a<=u[i])&&v.some((a,i)=>a<u[i]);
    });
  }
  return schedules;
}
if(typeof module!=='undefined'&&module.exports)module.exports=risk13;
