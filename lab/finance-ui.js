;(()=>{
 const fields=@@SPEC17@@,ps=@@SPEC16@@,names=['Direct DES','DES + SX','Acid scenario'];
 const fmt=(n,d=2)=>n==null?'—':n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
 const val=k=>$('f17'+k),threshold=x=>typeof x==='string'?x:fmt(Math.ceil(x*100)/100)+'%';
 let csv='';
 function draw(){
   const c={},p={},errors=[];
   csv='';$('export17').disabled=true;$('ledger17').innerHTML='';$('grid17').innerHTML='';
   for(const [k,label,v,lo,hi] of fields){
     const s=val(k).value,x=+s;
     if(!s.trim()||!(x>=lo&&x<=hi)||(['days','life'].includes(k)&&!Number.isInteger(x)))errors.push(label+' ('+lo+'–'+hi+')');
     c[k]=x;
   }
   if($('export16').disabled)errors.push('plant flowsheet inputs');
   if(errors.length){$('summary17').innerHTML='<aside>Check '+errors.join(', ')+'. Use whole years and operating days.</aside>';return}
   for(const [k] of ps)p[k]=+$('p16'+k).value;
   const point=series[0][0][$('time16').selectedIndex],s=screen17(plant16,p,point,c);
   const detail=r=>[names[r.mode],fmt(r.output,0),fmt(r.iron,3),fmt(r.initial,0),fmt(r.opex,0),fmt(r.msp),fmt(r.npv,0),fmt(r.irr),fmt(r.payback),r.reason||'Eligible'];
   const best=s.best;
   $('summary17').innerHTML='<p>Current basis · '+fmt(p.feed,1)+' kg/day · DES leach '+point[0]+' h · clarified DES return '+fmt(p.regen)+'% · '+c.days+' days/year</p>'+
    tab('Route|kg equiv/year|g Fe/kg equiv|Initial USD|Annual OPEX USD|MSP USD/kg|NPV USD|IRR %|Payback yr|Screen',s.cases.map(detail))+
    '<h3>Minimum clarified DES return</h3><p>Break-even uses your selling price. Parity matches the acid scenario’s MSP. The calculation holds metal yields and regeneration duty per kg treated fixed. Thresholds round upward to 0.01 percentage point. Cake losses still apply.</p>'+
    tab('Route|Zero NPV or better|Match or beat acid MSP',s.thresholds.map((r,i)=>[names[i],...r.map(threshold)]))+
    '<aside>'+(best?'Highest positive NPV on the eligible grid · '+names[best.mode]+' at '+fmt(best.feed,1)+' kg/day, USD '+fmt(best.npv,0)+'.':'No eligible grid case has positive NPV.')+' This ranking depends on the entered assumptions.</aside>';
   const r=s.cases[$('mode17').selectedIndex];
   const money=rows=>rows.map(([label,v])=>[label,fmt(v)]);
   $('ledger17').innerHTML=r.cap?
    tab('Equipment and basis|Size per unit|Reference|Count|Installed USD',r.cap.map(([l,x,ref,n,v])=>[l,fmt(x),ref,n,fmt(v)]))+
    tab('Year zero|USD',money([['Equipment',r.hardware],['Site and contingency',r.installed-r.hardware],['Initial solvent inventory',r.inventory],['Total',r.initial]]))+
    tab('Operating year|USD/year',money([...r.costs,['Total operating cost',r.opex],['Sales',r.sales],['Net cash flow',r.flow]]))+
    '<details><summary>Discounted cash flows</summary>'+tab('Year|Net USD|Present value USD',Array.from({length:c.life+1},(_,t)=>[t,fmt(t?r.flow:-r.initial),fmt(t?r.flow/(1+c.rate/100)**t:-r.initial)]))+'</details>':'<p>'+r.reason+'</p>';
   $('grid17').innerHTML=tab('kg/day|Route|Initial USD|MSP USD/kg|NPV USD|Screen',s.grid.map(x=>[fmt(x.feed,1),names[x.mode],fmt(x.initial,0),fmt(x.msp),fmt(x.npv,0),x.reason||'Eligible']));
   const out=[['Plant input','Value'],['DES time h',point[0]],['U03 Nd pct',point[1]],['U03 Fe pct',point[2]],...ps.map(([k,l])=>[l,p[k]]),['Economic input','Value'],...fields.map(([k,l])=>[l,c[k]]),
    ['Route','Break-even return pct','Acid parity return pct'],...s.thresholds.map((row,i)=>[names[i],...row]),
    ['Route','kg_day','status','annual_kg_equiv','Fe_g_kg','initial_USD','annual_opex','annual_sales','NPV','MSP','IRR_pct','payback_yr'],
    ...s.grid.map(x=>[names[x.mode],x.feed,x.reason||'Eligible',x.output,x.iron,x.initial,x.opex,x.sales,x.npv,x.msp,x.irr,x.payback])];
   for(const x of s.cases.filter(x=>x.cap)){
     out.push([names[x.mode],'size','reference','count','equipment_USD'],...x.cap,['Site contingency',x.installed-x.hardware],['First charge',x.inventory],['Annual item','USD'],...x.costs,['Year','Net USD','Discounted USD']);
     for(let t=0;t<=c.life;t++){const v=t?x.flow:-x.initial;out.push([t,v,v/(1+c.rate/100)**t])}
   }
   csv=out.map(row=>row.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');
   $('export17').disabled=false;
 }
 function reset(){for(const [k,l,v] of fields)val(k).value=String(v);$('mode17').selectedIndex=0;draw()}
 for(const [k] of fields)val(k).oninput=draw;
 for(const el of [...ps.map(([k])=>$('p16'+k)),$('time16'),$('reset16')]){
   const key=el===$('reset16')?'onclick':'oninput',previous=el[key];
   el[key]=()=>{previous();draw()};
 }
 $('mode17').oninput=draw;$('reset17').onclick=reset;
 $('export17').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='MagnetLoop-economics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 reset();
})();
