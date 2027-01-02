;(()=>{
 const spec=@@SPEC18@@,ps=@@SPEC16@@,fs=@@SPEC17@@;
 const names=['Direct DES','DES + SX','Acid scenario'],refs=[.71,767.2*.45359237/1000];
 const field=k=>$('e18'+k),fmt=(x,d=2)=>x==null?'—':x.toFixed(d);
 const flag=x=>x==null?'Unattainable':fmt(Math.ceil(x*100)/100)+'%';
 const box=['summary18','inventory18','utilities18','front18'];
 const table=(h,rows)=>tab(h,rows.map(row=>row.map(x=>typeof x==='number'?fmt(x):x)));
 let csv='';
 function draw(){
   for(const id of box)$(id).innerHTML='';
   csv='';$('export18').disabled=true;
   const invalid=[],p={},c={},e={};
   function get(node,l,max){
     const x=+node.value;
     if(!node.value.trim()||!(x>=0&&x<=max))invalid.push(l);
     return x;
   }
   if($('export17').disabled||$('export16').disabled)invalid.push('plant and financial inputs');
   for(const [k,l,v,max] of spec)e[k]=get(field(k),l,max);
   const ch=$('ch18').selectedIndex,grid=$('grid18').selectedIndex;
   e.ch=ch===2?get($('customCh18'),'custom choline chloride',1000):[3.6,2.18][ch];
   e.grid=grid===2?get($('customGrid18'),'custom grid',1000):refs[grid];
   if(invalid.length){$('summary18').innerHTML='<aside>Check '+invalid.join(', ')+'. Enter explicit nonnegative values within the field limits.</aside>';return}
   for(const [k] of ps)p[k]=+$('p16'+k).value;
   for(const [k] of fs)c[k]=+$('f17'+k).value;
   const j=$('time16').selectedIndex,points=series[0][0];
   const s=assess18(plant16,economics17,p,points,j,c,e);
   const chosen=s.selected[$('mode18').selectedIndex];
   const status=a=>a.reason||'Eligible';
   const parity=s.thresholds.map((v,i)=>[names[i],...(v?v.map(flag):['Ineligible','—','—','—'])]);
   $('summary18').innerHTML='<p>'+fmt(p.feed,1)+' kg/day · '+points[j][0]+' h DES contact · '+fmt(p.regen)+'% clarified return · '+fmt(p.filter*p.regen/100)+'% of total DES recycled</p>'+
    table('Route|kg equiv/day|kg CO₂e/kg equiv|t CO₂e/year|MSP USD/kg|Screen',s.selected.map(a=>[names[a.mode],fmt(a.product),fmt(a.gwp),fmt(a.annual),fmt(a.msp),status(a)]))+
    '<h3>Required clarified DES return</h3>'+tab('Route|Climate parity|MSP parity|Zero NPV or better|All three',parity)+
    '<p>Parity compares with the acid scenario. Thresholds round up to 0.01 percentage point and require eligible routes. Even at 100% regeneration, '+fmt(100-p.filter)+'% of circulating DES remains in the cake. Regeneration duty per kg treated stays fixed.</p>';
   if(chosen.product){
     const rows=chosen.rows.slice().sort((a,b)=>b[5]-a[5]);
     $('inventory18').innerHTML='<p>'+names[chosen.mode]+' · '+fmt(chosen.daily)+' kg CO₂e/day. Includes initial carrier production allocated over the plant life.</p>'+
      tab('Source|Amount/day|Unit|Factor|kg CO₂e/kg equiv|Share',rows.map(([name,unit,v,ef,d,y])=>[name,fmt(v,3),unit,fmt(ef,5),fmt(y,4),'<span style="display:block;min-width:85px;background:linear-gradient(90deg,#bce4d9 '+100*d/chosen.daily+'%,transparent 0)">'+fmt(100*d/chosen.daily,1)+'%</span>']));
   }else $('inventory18').textContent=chosen.reason;
   $('utilities18').innerHTML=tab('Grid|kg/kWh|Direct DES|DES + SX|Acid scenario',s.grids.map((r,i)=>[['India FY 2024–25','US 2023','Selected'][i],fmt([...refs,e.grid][i],4),...r.map(v=>fmt(v))]))+
    '<p>Route columns show kg CO₂e per kg equivalent. Daily utility and treatment loads follow.</p>'+
    tab('Route|Heat MJ|Power kWh|Gross wash L|Fresh L|Consumed L|Wet solids kg|Liquid waste kg',s.selected.map(a=>[names[a.mode],...[a.heat,a.power,a.gross,a.fresh,a.consumed,a.solids,a.liquids].map(x=>fmt(x,1))]))+
    '<small>Liquid waste excludes separately treated wash discharge.</small>';
   const front=s.grid.filter(r=>r.front);
   $('front18').innerHTML='<p><strong>'+(front.length?'Frontier · '+front.map(v=>names[v.mode]+' '+v.h+' h').join(', '):'No eligible case')+'</strong></p>'+
    tab('Route|Hours|MSP USD/kg|kg CO₂e/kg|NPV USD|Decision',s.grid.map(a=>[names[a.mode],a.h,fmt(a.msp),fmt(a.gwp),fmt(a.npv,0),a.front?'Frontier':a.reason||'Dominated']));
   const out=[['DES hours',points[j][0]],['ChCl source',['NaOH','Ch-OH','Custom'][ch]],['Grid',['India FY24-25','US 2023','Custom'][grid]],['ChCl factor',e.ch],['Grid factor',e.grid],
    ...ps.map(([k,l])=>[l,p[k]]),...fs.map(([k,l])=>[l,c[k]]),...spec.map(([k,l])=>[l,e[k]]),
    ['Route','climate_return_pct','MSP_return_pct','zero_NPV_return_pct','joint_return_pct'],...s.thresholds.map((a,i)=>[names[i],...(a?a.map(x=>x??'Unattainable'):['Ineligible'])]),
    ['Route','hours','status','frontier','kg_equiv_day','kgCO2e_kg','tCO2e_year','MSP','NPV','fresh_L_day','consumed_L_day','gross_L_day','liquid_kg_day','solids_kg_day'],
    ...s.grid.map(a=>[names[a.mode],a.h,status(a),a.front,a.product,a.gwp,a.annual,a.msp,a.npv,a.fresh,a.consumed,a.gross,a.liquids,a.solids]),
    ['Grid','Direct','SX','Acid'],...s.grids.map((r,i)=>[['India','US','Selected'][i],...r])];
   for(const a of s.selected)if(a.product)out.push([names[a.mode],'unit','daily_quantity','factor','kgCO2e_day','kgCO2e_kg'],...a.rows);
   csv=out.map(row=>row.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');
   $('export18').disabled=false;
 }
 function reset(){
   spec.forEach(([k,l,v])=>field(k).value=String(v));
   for(const id of ['mode18','grid18','ch18'])$(id).selectedIndex=0;
   $('customCh18').value='';$('customGrid18').value='';draw();
 }
 for(const el of [...spec.map(([k])=>field(k)),...['grid18','ch18','mode18','customCh18','customGrid18'].map(id=>$(id))])el.oninput=draw;
 for(const el of [...ps.map(([k])=>$('p16'+k)),...fs.map(([k])=>$('f17'+k)),$('time16'),$('reset16'),$('reset17')]){
   const key=el===$('reset16')||el===$('reset17')?'onclick':'oninput',old=el[key];
   el[key]=()=>{old();draw()};
 }
 $('reset18').onclick=reset;
 $('export18').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='MagnetLoop-footprint.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 reset();
})();
