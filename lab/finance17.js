// Constant-dollar unlevered screening. Plant and price objects remain immutable.
function economics17(plant,p,point,mode,c){
 const acid=mode===2,sx=mode===1;
 const q=acid?{...p,ratio:c.acidRatio,regen:0,regHeat:0,cp:c.acidCp,density:c.acidDensity}:p;
 const r=plant(q,acid?[c.acidTime,c.acidNd,c.acidFe]:point,sx);
 const fail=reason=>({mode,reason,eligible:false});
 if(!r.batches)return fail('No batch fits');
 const product=r.metals[0].oxide;
 if(product<=0)return fail('No Nd product');
 const iron=r.metals[1].product*1000/product;
 const heat=r.supply-(acid?r.duties[2][1]*100/q.eff:0);
 const cap=[];
 function add(label,key,size,ref,count=1){
   cap.push([label,size,ref,count,c[key]*count*(size/ref)**c.exp]);
 }
 add('Digestion kg/d','dig',r.alkali+q.feed,11000);
 add('Roasting kg/d','roaster',q.feed*q.keep/100,1000);
 add('Leach m³','reactor',r.working*100/q.fill,10);
 add('Separation kg/h','separator',(r.roast+r.des)/q.hours,1000);
 if(acid)add('Acid conditioning kg/d','acidUnit',r.des,12000);
 else add('DES loop kg/d','regenUnit',r.des,24000);
 if(sx){
   add('Extraction kg/h','contact',(r.clear+r.organic/q.ne)/q.hours,1000,q.ne);
   add('Stripping kg/h','contact',(r.organic+r.strip/q.ns)/q.hours,1000,q.ns);
 }
 add('Precipitation kg/h','ppt',r.equipment[8][2],1000);
 add('Calcination kg/h','kiln',r.dry/q.hours,20);
 const hardware=cap.reduce((s,a)=>s+a[4],0),installed=hardware*(1+c.other/100);
 // One batch of fresh circulating carriers as initial inventory. No terminal credit.
 const inventory=acid?0:(r.des*c.blend+r.organic*c.organic)/r.batches;
 const initial=installed+inventory;
 const waste=r.outgoing.reduce((s,row,i)=>s+([0,1,2,3,4,5,7].includes(i)?row[1]:0),0);
 const costs=[['Magnet',q.feed*c.magnet],['Caustic',r.alkali*c.base],
  [acid?'Prepared acid':'DES replacement',r.make*(acid?c.acidPrice:c.blend)],
  ['Acid conditioning',acid?r.roast*c.acidExtra:0],['Organic replacement',(r.organic-r.orgBack)*c.organic],
  ['Strip solution',r.strip*c.stripCost],['Oxalic acid',r.acid*c.ox],
  ['Heat',heat*c.heat],['Electricity',r.power*c.power],['Waste treatment',waste*c.waste]]
  .map(([s,v])=>[s,v*c.days]);
 costs.push(['Fixed overhead',c.fixed],['Maintenance',installed*c.maint/100]);
 const output=product*c.days,opex=costs.reduce((s,a)=>s+a[1],0),sales=output*c.price,flow=sales-opex;
 const annuity=i=>i===0?c.life:-Math.expm1(-c.life*Math.log1p(i))/i;
 const pv=annuity(c.rate/100),npv=flow*pv-initial,msp=(opex+initial/pv)/output;
 let irr=null;
 if(initial>0&&flow>0){
   let lo=-1,hi=Math.max(1,flow/initial);
   for(let j=0;j<100;j++){
     const mid=(lo+hi)/2;
     if(flow*annuity(mid)>initial)lo=mid;else hi=mid;
   }
   irr=100*(lo+hi)/2;
 }
 const payback=flow>0&&initial/flow<=c.life?initial/flow:null;
 const reason=iron>c.limit?'Fe above limit':q.feed>c.ceiling?'Feed unavailable':initial>c.budget?'Over budget':'';
 return {mode,output,iron,heat,cap,hardware,installed,inventory,initial,costs,opex,sales,flow,npv,msp,irr,payback,reason,eligible:!reason};
}
function screen17(plant,p,point,c){
 const solve=(mode,patch={})=>economics17(plant,{...p,...patch},point,mode,c);
 const cases=[0,1,2].map(i=>solve(i));
 const threshold=(i,parity)=>{
   const low=solve(i,{regen:0}),high=solve(i,{regen:100});
   if(!high.eligible)return high.reason;
   if(parity&&!cases[2].eligible)return 'Acid ineligible';
   const gap=r=>parity?cases[2].msp-r.msp:r.npv;
   if(gap(low)>=0)return 0;
   if(gap(high)<0)return 'Unattainable';
   return -100*gap(low)/(gap(high)-gap(low));
 };
 const thresholds=[0,1].map(i=>[threshold(i,false),threshold(i,true)]);
 const grid=[.5,.75,1,1.25,1.5,2].flatMap(x=>cases.map(({mode})=>({feed:x*p.feed,...solve(mode,{feed:x*p.feed})})));
 const best=grid.filter(a=>a.eligible&&a.npv>0).sort((a,b)=>b.npv-a.npv||a.feed-b.feed)[0]||null;
 return {cases,grid,best,thresholds};
}
if(typeof module!=='undefined'&&module.exports)module.exports={economics17,screen17};
