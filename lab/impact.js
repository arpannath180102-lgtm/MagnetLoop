;(()=>{
const fields=@@FIELDS8@@, ref=published(1), grids=[['India FY 2024–25',.710],['US 2023',767.2*.45359237/1000]];
const ids=['y8','direct8',...fields.flatMap((_,i)=>['act8'+i,'ef8'+i])];
function get(id){
 const el=$(id),x=Number(el.value);
 if(el.validity?.badInput||!Number.isFinite(x)||x<0||x>1e10)throw Error('Enter non-negative quantities and factors up to 10¹⁰.');
 return el.value===''?null:x
}
const fmt=x=>x==null?'Unknown':x!==0&&x<.001?x.toExponential(3):x.toFixed(4);
function render(){
 try{
 const y=get('y8'),loss=get('act82'),rho=$('rho8').selectedIndex?846:850;
 if(!(y>0&&y<=100)||loss>100)throw Error('Yield must be above 0 and at most 100%. Loss cannot exceed 100%.');
 const oxide=ref.oxide*y/100, measured=get('direct8'), direct=measured??ref.kmol*y/100*3*44.0095, intensity=direct/oxide;
 const mode=measured===null?'Complete oxidation scenario':'User CO₂ override';
 const rows=fields.map(([name,unit],i)=>{
 let a=get('act8'+i),f=get('ef8'+i);
 if(i===2&&a!==null)a=2*rho*a/100;
 return [name,unit,a,f,a===null?null:a/oxide,a===0?0:a===null||f===null?null:a*f/oxide]
 });
 if(!Number.isFinite(1/oxide)||rows.some(r=>r.slice(2).some(x=>x!==null&&!Number.isFinite(x)))||!Number.isFinite(intensity))throw Error('Yield too small for calculation.');
 const missing=rows.filter(r=>r[5]==null), sum=rows.reduce((s,r)=>s+(r[5]??0),intensity);
 $('cards8').innerHTML=[[fmt(oxide),'kg oxide equivalent/m³'],[fmt(direct),'kg CO₂/m³'],[fmt(intensity),'kg CO₂/kg oxide equivalent']].map(([x,n])=>'<article><b>'+x+'</b>'+n+'</article>').join('');
 const grid=grids.map(([name,f])=>[name,f,intensity/f,rows[0][4]===null?null:rows[0][4]*f]);
 $('grid8').innerHTML=tab('Generation mix|kg CO₂/kWh|Parity kWh/kg oxide|Electricity CO₂ kg/kg oxide',grid.map(([n,...v])=>[n,...v.map(fmt)]));
 $('result8').textContent=mode+' · '+(missing.length?'Partial subtotal':'Listed flows only')+' · '+fmt(sum)+' kg CO₂e/kg oxide equivalent. '+missing.length+' of 7 inventory rows unresolved.';
 $('rows8').innerHTML=tab('Flow|Unit|Per m³|Factor|Per kg oxide|kg CO₂e/kg oxide',rows.map(([n,u,...v])=>[n,u,...v.map(fmt)]));
 $('err8').textContent='';$('top8').hidden=false;$('download8').disabled=false;
 $('download8').onclick=()=>{
 const csv=[['yield_pct',y],['density_kg_m3',rho],['loss_pct',loss],[mode,direct,'kg CO2/m3'],['oxide_kg_m3',oxide],['unresolved',missing.length],['listed_subtotal_kg_CO2e_per_kg',sum],['flow','unit','per_m3','factor_kgCO2e_per_unit','per_kg_oxide','kgCO2e_per_kg_oxide'],[mode,'kg CO2',direct,1,intensity,intensity],...rows,['independent_grid','kgCO2_kWh','parity_kWh_kg','electricity_kgCO2_kg'],...grid].map(r=>r.join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='MagnetLoop-scenario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 }catch(e){$('top8').hidden=true;$('download8').disabled=true;$('rows8').innerHTML='';$('result8').textContent='';$('err8').textContent=e.message}
}
$('compare8').innerHTML=tab('Hydrated sulfate model|kg CO₂e/kg sulfate|Relative to pilot without recovery',[['Lab · 24 h',128.0704],['Lab · 6 h',40.08283],['Pilot · no recovery',8.190486],['Pilot · recovery',.963661]].map(([n,v])=>[n,v,(v/8.190486).toFixed(3)+' ×']));
$('sync8').onclick=()=>{for(const [a,b] of [['y8','yield7'],['act82','loss7'],['act83','fresh7'],['act80','elec7']])$(a).value=$(b).value;$('rho8').selectedIndex=$('rho7').selectedIndex;render()};
$('reset8').onclick=()=>{for(const id of ids)$(id).value='';$('y8').value='100';$('rho8').selectedIndex=0;render()};
for(const id of [...ids,'rho8'])$(id).oninput=render;
$('reset8').onclick()
})();
