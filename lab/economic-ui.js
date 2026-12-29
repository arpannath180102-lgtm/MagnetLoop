function teaView(){
 const q=+$('q7').value,market=markets[$('year7').selectedIndex],dy=$('dy7').selectedIndex===0,rho=$('rho7').selectedIndex===0?850:846;
 let c,u={};
 try{
 for(let [id] of spec7){
  if($(id).validity?.badInput)throw Error('Check the numeric inputs.');
  u[id]=$(id).value===''?null:Number($(id).value);
 }
 c=economics(q,market,dy,rho,u);
 }catch(e){$('error7').textContent=e.message;$('live7').hidden=true;$('costs7').innerHTML='';$('decision7').innerHTML='';$('download7').disabled=true;return}
 $('error7').textContent='';$('live7').hidden=false;$('download7').disabled=false;
 const num=(v,d=2)=>v===null?'Unknown':v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),usd=v=>v===null?'Unknown':'$'+num(v);
 const ref=published(1),actual=u.quote7!==null;
 $('cards7').innerHTML=[[usd(c.budget),'Sales budget per m³ feed'],[num(c.qty,3)+' kg','Output equivalent per m³'],[usd(c.price),'Value per kg equivalent']].map(([v,t])=>'<article><b>'+v+'</b>'+t+'</article>').join('');
 $('basis7').textContent=(actual?'Buyer quote scenario. The table below remains a separate oxide-price benchmark.':'Basket scenario at '+u.pay7+'% realisation and '+u.yield7+'% downstream yield.')+' At '+q+' m³/h the gross value is '+usd(c.budget*q)+'/h. '+(c.volume===null?'Annual totals require operating hours.':'Annual sales at the stated hours = '+usd(c.volume*c.budget)+'.');
 $('bar7').innerHTML='<div style="display:flex;height:44px;color:white;min-width:320px;font-weight:bold">'+c.parts.map(([el,m,w,p,v],i)=>'<div style="display:grid;place-items:center;background:'+['#0c6b60','#24445f','#994622'][i]+';width:'+100*v/c.base+'%">'+el+' '+num(100*v/c.base,0)+'%</div>').join('')+'</div><small>Shares of full reference value before discount or exclusion of Dy.</small>';
 $('parts7').innerHTML=tab('Element|Loaded kg/m³|Oxide equiv. kg/m³|USGS $/kg|Full $/m³|Credited $/m³ before discount',c.parts.map(([e,m,w,p,v,h])=>[e,num(m,3),num(w,3),p,num(v),num(h)]));
 const d=c.parts.find(x=>x[0]==='Dy')[4];
 $('swing7').textContent='At full conversion, removing Dy credit changes the reference from '+usd(c.base)+' to '+usd(c.base-d)+' per m³. Confirm whether the buyer pays for Dy before relying on the higher value.';
 const limits=[['Oxalate · RE stoichiometry',ref.minimum],['Oxalate · gross replacement',53.5994],...[.01,.1,1].map(z=>['HDES · '+z+'% loss per pass',2*rho*z/100])];
 $('limits7').innerHTML=tab('Input scenario|kg/m³ feed|Price ceiling $/kg',limits.map(([name,x])=>[name,num(x,3),num(c.budget/x)]));
 const hist=markets.map(m=>{let a=economics(q,m,true,rho,u);return [m.year,m.Nd,m.Pr,m.Dy,m.power,a.base,a.base-a.parts.find(x=>x[0]==='Dy')[4]]});
 $('history7').innerHTML=tab('Year|Nd $/kg|Pr $/kg|Dy $/kg|US $/kWh|Full $/m³|Excluding Dy $/m³',hist.map(row=>[...row.slice(0,4),num(row[4],4),...row.slice(5).map(v=>num(v))]));
 const annual=x=>x===null||c.volume===null?null:x*c.volume;
 $('costs7').innerHTML=tab('Cost category|USD/m³ feed|USD/year',c.items.map(([k,v])=>[k,num(v),num(annual(v))]));
 const miss=c.items.filter(v=>v[1]===null).length;
 let report='<aside><b>'+usd(c.known)+'/m³ '+(miss?'in entered costs':'total levelised cost')+'</b>. '+(miss?miss+' categories incomplete. ':'')+(c.left<0?'Entered costs exceed the sales budget by '+usd(-c.left)+'/m³.':usd(c.left)+'/m³ '+(miss?'remains for all missing costs combined. This is not profit.':'remains after annualised costs.'))+'</aside>';
 if(c.maxCap!==null)report+='<p>'+(c.maxCap<0?'Operating cash flow is negative even before initial investment.':'Maximum investment at zero NPV = '+usd(c.maxCap)+'.')+'</p>';
 if(c.complete)report+=tab('Economic result|USD', [['Break-even per kg equivalent',c.unitCost===null?'No output':num(c.unitCost)],['Annual operating cash flow',num(c.cash)],['Pre-tax NPV',num(c.npv)]]);
 if(u.fresh7!==null&&u.fresh7<ref.minimum*u.yield7/100)report+='<aside>Fresh oxalate is below the selected product’s stoichiometric demand. Check the regeneration balance or add another source before using these results.</aside>';
 $('decision7').innerHTML=report;
 $('download7').onclick=()=>{
 let rows=[['MagnetLoop U05 fixed Table 4 reference','USD'],['price year',market.year],['credit Dy',dy],['HDES kg/m3',rho],['feed m3/h',q],...spec7.map(([id,l])=>[l,u[id]??'unknown']),['Electricity USD/kWh',market.power],['Sales basis',actual?'quote':'basket'],['Metal','loaded kg/m3','oxide kg/m3','USD/kg','full USD/m3','credited before discount USD/m3'],...c.parts,['Output kg/m3',c.qty],['Sales budget USD/m3',c.budget],['Annual volume m3',c.volume],['Annual sales USD',annual(c.budget)],['Category','USD/m3','USD/year'],...c.items.map(([k,v])=>[k,v,annual(v)]),['Costs complete',c.complete],['Entered USD/m3',c.known],['Remaining after entered costs USD/m3',c.left],['CRF',c.crf],['Break-even USD/kg',c.unitCost],['Cash USD/year',c.cash],['Pre-tax NPV USD',c.npv],['PV operating cash USD',c.maxCap],['Fresh below RE minimum',u.fresh7===null?'unknown':u.fresh7<ref.minimum*u.yield7/100],['Reference','Yu et al. 10.1016/j.hydromet.2023.106209, USGS MCS 2026, EIA 2025']];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>'"'+String(v??'unknown').replaceAll('"','""')+'"').join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download='economic-case.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
function initEcon(){
 for(let [id,,v]of spec7)$(id).value=v??'';
 for(let id of ['year7','dy7','rho7'])$(id).selectedIndex=0;
 $('q7').value=$('pq').value;teaView()
}
for(let id of [...spec7.map(x=>x[0]),'year7','rho7','dy7'])$(id).oninput=teaView;
$('q7').oninput=()=>{$('pq').value=$('q7').value;processView();teaView()};
$('pq').oninput=()=>{$('q7').value=$('pq').value;processView();teaView()};
$('preset6').onclick=()=>{flowIds.forEach((id,i)=>$(id).value=defaults6[i]);$('q7').value=1;processView();teaView()};
$('reset7').onclick=initEcon;initEcon()
