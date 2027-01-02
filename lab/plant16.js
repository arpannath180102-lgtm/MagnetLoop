// Steady-day bookkeeping for U03. All carrier flows exclude dissolved metals.
function plant16(p,point,sx){
 const [t,nd,fe]=point,F=p.feed,prep=p.keep/100,filter=p.filter/100;
 const roast=F*prep*(1+p.gain/100),alkali=10*F,des=roast*p.ratio;
 const clear=des*filter,returned=clear*p.regen/100,make=des-returned;
 const organic=sx?clear*p.org:0,strip=organic*p.strip,orgBack=organic*p.orgBack/100;
 const metals=[],contacts=[];
 for(const [name,fraction,leach,d,s,precip,aw] of [
   ['Nd',.195,nd,p.dNd,p.sNd,p.pNd,144.242],['Fe',.532,fe,p.dFe,p.sFe,p.pFe,55.845]]){
   const input=F*fraction,solid=input*prep,solution=solid*leach/100,liquor=solution*filter;
   let raff=0,loaded=0,spent=0,rich=liquor;
   if(sx){
     raff=liquor;
     for(let i=1;i<=p.ne;i++){
       const old=raff;raff=old/(1+d*p.org/p.ne);
       contacts.push([name,'Extract',i,old,old-raff,raff]);
     }
     loaded=liquor-raff;spent=loaded;
     for(let i=1;i<=p.ns;i++){
       const old=spent;spent=old/(1+s*p.strip/p.ns);
       contacts.push([name,'Strip',i,old,old-spent,spent]);
     }
     rich=loaded-spent;
   }
   const ppt=rich*precip/100,product=ppt*p.collect/100;
   const losses=[input-solid,solid-solution,solution-liquor,raff,spent,rich-ppt,ppt-product];
   metals.push({name,input,solid,solution,liquor,loaded,rich,ppt,product,losses,
     closure:input-product-losses.reduce((a,b)=>a+b,0),oxide:product*(1+23.9985/aw),mol:ppt/aw});
 }
 const sum=k=>metals[0][k]+metals[1][k];
 // Fully oxidised, anhydrous trivalent oxalate equivalents. No reagent excess.
 const m=sum('mol'),acid=1.5*m*90.034,hydrogen=3*m*1.008,oxygen=.75*m*31.998;
 const dry=sum('ppt')+acid-hydrogen,gas=3*m*44.009;
 const oxide=sum('oxide'),dust=metals.reduce((a,m)=>a+(m.ppt-m.product)*(1+23.9985/(m.name==='Nd'?144.242:55.845)),0);
 const incoming=[['Magnet',F],['50% alkali solution',alkali],['Net roast uptake',roast-F*prep],
   ['DES make-up',make],['Organic make-up',organic-orgBack],['Strip carrier',strip],
   ['Oxalic acid equivalent',acid],['Calcination oxygen',oxygen]];
 const outgoing=[['Pretreatment rejects',F*(1-prep)],['Spent alkali carrier',alkali],
   ['Cake including retained DES',roast-sum('liquor')+des-clear],
   ['DES purge and raffinate metals',clear-returned+metals.reduce((a,b)=>a+b.losses[3],0)],
   ['Organic purge and residual metals',organic-orgBack+metals.reduce((a,b)=>a+b.losses[4],0)],
   ['Mother-liquor solutes and strip carrier',sum('rich')-sum('ppt')+strip+hydrogen],
   ['Calciner gas equivalent',gas],['Oxide dust',dust],['Collected oxide equivalents',oxide]];
 const total=a=>a.reduce((s,r)=>s+r[1],0);
 const closure=total(incoming)-total(outgoing);
 const batches=Math.floor(p.hours/(t+p.turn)),working=batches?(roast+des)/p.density/batches:null;
 const duties=[['Digestion',F*p.digest],['Roasting',F*prep*p.roastHeat],
   ['DES preparation',make*p.cp*45/1000],['Leach warm-up',(des*p.cp+roast*p.solidCp)*55/1000],
   ['Solvent regeneration',clear*p.regHeat+organic*p.orgHeat],['Calcination',dry*p.calcHeat]];
 const heat=total(duties),supply=heat/(p.eff/100),power=p.electric*F;
 const equipment=[['Digester charge','kg/day',alkali+F],['Roaster inlet equivalent','kg/day',F*prep],
  ['Leach batches per day','batches',batches],['Leach working volume','m³',working],
  ['Leach nominal volume','m³',batches?working*100/p.fill:null],
  ['Separator slurry','kg/h',(des+roast)/p.hours],['Extraction contacts','stages',sx?p.ne:0],
  ['Strip contacts','stages',sx?p.ns:0],['Precipitation inlet','kg/h',((sx?strip:clear)+sum('rich'))/p.hours],
  ['Dry calciner feed','kg/h',dry/p.hours]];
 return {metals,contacts,roast,alkali,des,returned,make,organic,orgBack,strip,clear,acid,dry,oxide,
   incoming,outgoing,closure,duties,heat,supply,power,equipment,batches,working};
}
if(typeof module!=='undefined'&&module.exports)module.exports=plant16;
