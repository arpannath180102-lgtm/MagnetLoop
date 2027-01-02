;(()=>{
 const spec=@@SPEC16@@,steps=@@LABELS16@@,fmt=(x,n=3)=>x===null?'Infeasible':x.toFixed(n);
 const field=k=>$('p16'+k),sum=rows=>rows.reduce((s,r)=>s+r[1],0);
 let csv='',selected=0,notes=[];
 function inspect(i){
   selected=i;
   steps.forEach((_,j)=>$('node16'+j).style.background=j===i?'#874619':'#09665c');
   $('detail16').innerHTML=notes.length?'<article><strong>'+steps[i]+'</strong><p>'+notes[i]+'</p></article>':'';
 }
 function draw(){
   csv='';notes=[];$('export16').disabled=true;
   const p={},invalid=[],sx=$('route16').selectedIndex===1;
   for(const [key,label,def,lo,hi] of spec){
     const raw=field(key).value,x=+raw;
     if(!raw.trim()||!(x>=lo&&x<=hi)||(['ne','ns'].includes(key)&&!Number.isInteger(x)))invalid.push(label+' ('+lo+'–'+hi+')');
     p[key]=x;
   }

   if(invalid.length){
     $('output16').innerHTML='<aside>Check '+invalid.join(', ')+'. Contact counts must be whole numbers. Both routes use these inputs for comparison.</aside>';
     $('path16').style.display='none';$('detail16').innerHTML='';$('ledgers16').innerHTML='';return;
   }
   $('path16').style.display='block';
   $('loop16').innerHTML=sx?'<path d="M840 260V240H887V46H865"/>':'<path d="M345 260V232H22V7H780V12"/>';
   const point=series[0][0][$('time16').selectedIndex],both=[false,true].map(v=>plant16(p,point,v)),r=both[+sx];
   const [nd,fe]=r.metals,kg=v=>fmt(v)+' kg/day',pct=v=>fmt(v,2)+'%',prod=v=>v.metals[0].product;
   const card=(a,b)=>'<article>'+a+'<b>'+b+'</b></article>';
   $('output16').innerHTML='<div class="grid">'+card('Nd reaching product',kg(nd.product))+card('Feed Nd recovery',pct(100*nd.product/nd.input))+card('Fe in product',kg(fe.product))+'</div>'+
     (r.batches?'':'<aside>No complete leach batch fits the available hours. All flows below are unmet daily requirements.</aside>')+
     '<p>Leach observation · '+point[0]+' h · Nd '+point[1]+'% · Fe '+point[2]+'%. Flow labels show elemental Nd in kg/day unless marked DES. Select any box for details.</p>';
   const flow=[nd.input,nd.solid,r.des,nd.solution,nd.liquor,sx?nd.loaded:nd.liquor,nd.rich,nd.ppt,nd.product,r.returned];
   steps.forEach((s,i)=>{
     const el=$('node16'+i);el.innerHTML=(i===9?'↺ ':i===2?'↳ ':i+1+' · ')+s+'<br>'+(!sx&&[5,6].includes(i)?'Bypassed':fmt(flow[i],2)+([2,9].includes(i)?' DES':' Nd'));
   });
   notes=[
     'Magnet feed '+kg(p.feed)+' with '+kg(nd.input)+' Nd and '+kg(fe.input)+' Fe. The remaining 27.3% is lumped.',
     'Digestion solution '+kg(r.alkali)+' at 50% NaOH. Retained solids are roasted for 3 h at 450 °C. Roasted solids '+kg(r.roast)+'.',
     'Blend fresh DES '+kg(r.make)+' with '+kg(r.returned)+' regenerated DES. Fresh choline chloride '+kg(r.make*139.62/243.68)+' and malonic acid '+kg(r.make*104.06/243.68)+' on an anhydrous equimolar basis.',
     'Dissolved Nd '+kg(nd.solution)+' and Fe '+kg(fe.solution)+'. Unleached Nd '+kg(nd.losses[1])+'.',
     'Retained DES '+kg(r.des-r.clear)+' with '+kg(nd.losses[2])+' dissolved Nd. Clarified carrier '+kg(r.clear)+'.',
     sx?'Across '+p.ne+' contacts, '+kg(r.organic)+' organic receives '+kg(nd.loaded)+' Nd. Raffinate Nd '+kg(nd.losses[3])+'.':'The reference route sends clarified liquor to precipitation.',
     sx?'Across '+p.ns+' contacts, '+kg(r.strip)+' strip carrier receives '+kg(nd.rich)+' Nd. Unstripped Nd '+kg(nd.losses[4])+'.':'No organic solvent or strip carrier is required in this route.',
     'Oxalic acid equivalent '+kg(r.acid)+'. Anhydrous precipitate '+kg(r.dry)+'. Nd remaining in mother liquor '+kg(nd.losses[5])+'.',
     'At 900 °C for 2 h the model gives '+kg(nd.oxide)+' Nd₂O₃ equivalent and '+kg(fe.oxide)+' Fe₂O₃ equivalent after collection. Other oxides are unresolved.',
     'DES returned to blending '+kg(r.returned)+'. Regeneration loss '+kg(r.clear-r.returned)+'. Organic recycled to extraction '+kg(r.orgBack)+'.'
   ];
   inspect(selected);
   const names=['Direct','Extraction + strip'];
   const comparison=both.map((v,i)=>[names[i],prod(v),v.metals[1].product,v.make,v.organic-v.orgBack,v.supply,v.power]);
   const losses=['Pretreatment','Undissolved','Entrained liquor','Raffinate','Residual organic','Mother liquor','Dust','Product'];
   const balances=losses.map((name,i)=>[name,...r.metals.map(m=>i===7?m.product:m.losses[i])]);
   const table=(h,rows)=>tab(h,rows.map(row=>row.map(x=>typeof x==='number'?fmt(x):x===null?'Infeasible':x)));
   const recycle=[['DES',r.des,r.returned,r.make],['Organic',r.organic,r.orgBack,r.organic-r.orgBack]];
   const heat=[...r.duties,['Useful duty',r.heat],['Delivery losses',r.supply-r.heat],['Heat supplied',r.supply]];
   const h1='Route|Nd kg/d|Fe kg/d|Fresh DES kg/d|Fresh organic kg/d|Heat MJ/d|Electricity kWh/d';
   const h2='Destination|Nd kg/day|Fe kg/day',h3='Carrier|Circulating kg/d|Returned kg/d|Fresh kg/d';
   const h4='Metal|Step|Contact|Entering kg/d|Transferred kg/d|Remaining kg/d';
   const mass=[...r.incoming.map(([s,v])=>['In',s,v]),...r.outgoing.map(([s,v])=>['Out',s,v])];
   const closure=[['Total mass',sum(r.incoming),sum(r.outgoing),r.closure],...r.metals.map(m=>[m.name,m.input,m.product+sum(m.losses.map(v=>['',v])),m.closure])];
   const h5='Balance|Inputs kg/d|Outputs kg/d|Residual kg/d';
   $('ledgers16').innerHTML='<h3>Compare routes on identical feed</h3>'+table(h1,comparison)+'<p>Nd and Fe refer to the collected product. Only the direct sequence follows U03. The extra separation assumes compatible phases and constant distribution coefficients.</p><h3>Where the metals finish</h3>'+table(h2,balances)+table(h5,closure)+
    '<h3>Solvent return</h3>'+table(h3,recycle)+(sx?'<details open><summary>Individual contacts</summary>'+table(h4,r.contacts)+'</details>':'')+
    '<details><summary>External mass ledger</summary>'+table('Direction|Stream|kg/day',mass)+'</details>'+
    '<details open><summary>Equipment and utilities</summary>'+table('Equipment|Unit|Requirement',r.equipment)+table('Thermal duty|MJ/day',heat)+'<p>Electricity '+fmt(r.power)+' kWh/day. The nominal leach volume assumes one vessel and complete daily batches. Other equipment entries are average throughput requirements.</p></details>';
   const data=[['Selected route',names[+sx]],['U03 hours',point[0]],['Nd leach pct',point[1]],['Fe leach pct',point[2]],...spec.map(([k,l])=>[l,p[k]]),h1.split('|'),...comparison,h2.split('|'),...balances,h5.split('|'),...closure,h3.split('|'),...recycle,h4.split('|'),...r.contacts,['Direction','Stream','kg/day'],...mass,['Fresh ChCl kg/day',r.make*139.62/243.68],['Fresh malonic acid kg/day',r.make*104.06/243.68],['Nd oxide equivalent kg/day',nd.oxide],['Fe oxide equivalent kg/day',fe.oxide],['Equipment','Unit','Requirement'],...r.equipment,['Duty','MJ/day'],...heat,['Electricity kWh/day',r.power]];
   csv=data.map(row=>row.map(x=>x===null?'Infeasible':x).join(',')).join('\n');
   $('export16').disabled=false;
 }
 function reset(){spec.forEach(([k,l,v])=>field(k).value=String(v));$('time16').selectedIndex=2;$('route16').selectedIndex=0;selected=0;$('sx16').open=false;draw()}
 steps.forEach((_,j)=>$('node16'+j).onclick=()=>inspect(j));
 spec.forEach(([k])=>field(k).oninput=draw);
 $('time16').oninput=draw;$('route16').oninput=()=>{$('sx16').open=$('route16').selectedIndex===1;draw()};$('reset16').onclick=reset;
 $('export16').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='MagnetLoop-plant.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 reset();
})();
