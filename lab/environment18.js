// Scenario screening on the same feed, operating calendar and product as finance17.
function impact18(plant,finance,p,pt,mode,c,e){
 const a=finance(plant,p,pt,mode,c),acid=mode===2,sx=mode===1;
 const h=acid?c.acidTime:pt[0];
 if(!a.output)return {mode,h,eligible:false,reason:a.reason};
 const q=acid?{...p,ratio:c.acidRatio,regen:0,regHeat:0,cp:c.acidCp,density:c.acidDensity}:p;
 const r=plant(q,acid?[h,c.acidNd,c.acidFe]:pt,sx);
 const product=a.output/c.days,life=c.life*c.days;
 const initial=acid?0:r.des/r.batches/life,organicStart=r.organic/r.batches/life;
 const blend=acid?0:r.make+initial,organic=r.organic-r.orgBack+organicStart;
 const gross=p.feed*(e.wash+(sx?e.extra:acid?e.acidWash:0));
 const fresh=gross*(1-e.reuse/100),consumed=fresh*e.loss/100;
 const streams=r.outgoing.map(x=>x[1]);
 const solids=streams[0]+streams[2]+streams[7],liquids=streams[1]+streams[3]+streams[4]+streams[5];
 const rows=[];
 function add(name,unit,amount,factor){
   rows.push([name,unit,amount,factor,amount*factor,amount*factor/product]);
 }
 add('Scrap logistics','kg',p.feed,e.feed);
 add('Caustic solution','kg',r.alkali,e.na);
 add('Choline chloride','kg',blend*139.62/243.68,e.ch);
 add('Malonic acid','kg',blend*104.06/243.68,e.ma);
 add('Prepared acid','kg',acid?r.des:0,e.acid);
 add('Acid conditioning','kg roast',acid?r.roast:0,e.cond);
 add('Organic','kg',organic,e.org);
 add('Strip solution','kg',r.strip,e.strip);
 add('Oxalic acid','kg',r.acid,e.ox);
 add('Heat supply','MJ',a.heat,e.fuel);
 add('Electricity','kWh',r.power,e.grid);
 add('Calciner carbon','kg CO2',streams[6],1);
 add('Wet solid waste','kg',solids,e.solid);
 add('Liquid treatment','kg',liquids,e.liquid);
 add('Wash supply','m3',fresh/1000,e.fresh);
 add('Wash discharge','m3',(fresh-consumed)/1000,e.effluent);
 const daily=rows.reduce((s,x)=>s+x[4],0);
 return {mode,h,product,rows,daily,gwp:daily/product,annual:daily*c.days/1000,heat:a.heat,power:r.power,
  gross,fresh,consumed,solids,liquids,initial,organicStart,blend,msp:a.msp,npv:a.npv,eligible:a.eligible,reason:a.reason};
}
function assess18(plant,finance,p,points,idx,c,e){
 const solve=(m,pt,regen=p.regen)=>impact18(plant,finance,{...p,regen},pt,m,c,e);
 const selected=[0,1,2].map(m=>solve(m,points[idx])),acid=selected[2];
 const grid=[...points.flatMap(pt=>[solve(0,pt),solve(1,pt)]),acid];
 const eligible=grid.filter(a=>a.eligible);
 for(const a of grid)a.front=a.eligible&&!eligible.some(b=>b.msp<=a.msp&&b.gwp<=a.gwp&&(b.msp<a.msp||b.gwp<a.gwp));
 const thresholds=[0,1].map(m=>{
   if(!acid.eligible||!selected[m].eligible)return null;
   const lo=solve(m,points[idx],0),hi=solve(m,points[idx],100);
   function limit(key,target){
     if(lo[key]<=target)return 0;
     if(hi[key]>target)return null;
     return 100*(lo[key]-target)/(lo[key]-hi[key]);
   }
   const climate=limit('gwp',acid.gwp),cost=limit('msp',acid.msp),profit=limit('msp',c.price);
   return [climate,cost,profit,[climate,cost,profit].includes(null)?null:Math.max(climate,cost,profit)];
 });
 const grids=[.710,767.2*.45359237/1000,e.grid].map(v=>selected.map(r=>r.product?r.gwp+(v-e.grid)*r.power/r.product:null));
 return {selected,grid,thresholds,grids};
}
if(typeof module!=='undefined'&&module.exports)module.exports=assess18;
if(typeof module!=='undefined'&&module.exports)module.exports.impact18=impact18;
