;(()=>{
 const spec=@@PARAM13@@,pts=@@PTS12@@,ids=['min13','share13','seed13',...spec.flatMap((_,i)=>['low13'+i,'high13'+i])];
 let rows=[],csv='';
 const f=x=>x===null?'—':x.toFixed(3);
 const table=(h,data)=>'<div class="scroll"><table><thead><tr>'+h.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 function clear(){
   rows=[];csv='';$('save13').disabled=true;$('effects13').innerHTML='';
   $('out13').innerHTML='<p>Run the analysis to refresh results.</p>';
 }
 function sensitivity(){
   if(!rows.length)return;
   const a=rows[$('which13').selectedIndex];
   $('effects13').innerHTML=table('Assumption|Recovery|Fresh volume|Cost intensity|Climate intensity',a.effects.map((row,i)=>[spec[i][0],...row.map(x=>x===null?'—':'<span style="display:block;background:linear-gradient(90deg,#bce4d9 '+Math.min(x*100,100)+'%,transparent 0)">'+f(x)+'</span>')]));
 }
 function draw(){
   clear();
   const raw=ids.map(id=>$(id).value),v=raw.map(Number),[floor,target,seed]=v;
   const ranges=spec.map((_,i)=>v.slice(3+2*i,5+2*i));
   if(raw.some(x=>!x.trim())||!v.every(Number.isFinite)||floor<0||floor>100||target<0||target>100||!Number.isInteger(seed)||seed<0||seed>4294967295||
     ranges.some(([l,h],i)=>l>h||l<(i===2?-1:0)||h>[99,100,1,1e6,1e6,1e6,1e6][i])){
     $('out13').innerHTML='<aside>Complete all fields with low ≤ high. Use 0–99% for loss, 0–100% for other percentages, −1 to 1 for pixels, 0–1,000,000 for prices and factors, and a whole seed from 0 to 4294967295.</aside>';return;
   }
   rows=risk13(campaign12,pts,ranges,floor,target,seed);
   const front=rows.filter(r=>r.front).map(r=>r.n);
   $('out13').innerHTML='<h3>'+(front.length?'Eligible frontier · '+front.join(', ')+' uses':'No schedule meets the required share')+'</h3>'+
     table('Uses|Share meeting floor %|Mean recovery %|P05–P95 %|Fresh L / 60 batches|USD/mmol|kg CO₂e/mmol|Decision',rows.map(r=>[r.n,f(r.pass),f(r.avg[0]),f(r.q05[0])+'–'+f(r.q95[0]),...r.avg.slice(1).map(f),r.front?'Frontier':r.eligible?'Dominated':'Below target']));
   sensitivity();
   const metrics=['recovery_pct','fresh_L','USD_per_mmol','kgCO2e_per_mmol'];
   csv=[['uses','seed','N','floor_pct','required_pct','pass_pct','eligible','frontier',...['mean','p05','p95'].flatMap(s=>metrics.map(m=>s+'_'+m)),...spec.flatMap(([name,unit])=>[name+' low '+unit,name+' high '+unit,...metrics.map(m=>'ST '+name+' '+m)])],
     ...rows.map(r=>[r.n,seed,4096,floor,target,r.pass,r.eligible,r.front,...r.avg,...r.q05,...r.q95,...ranges.flatMap((x,i)=>[...x,...r.effects[i]])])].map(x=>x.join(',')).join('\n');
   $('save13').disabled=false;
 }
 function reset(){
   [80,95,2026,...spec.flatMap(x=>x.slice(2))].forEach((x,i)=>$(ids[i]).value=String(x));
   $('which13').selectedIndex=5;draw();
 }
 for(const id of ids)$(id).oninput=clear;
 $('which13').oninput=sensitivity;$('go13').onclick=draw;$('reset13').onclick=reset;
 $('save13').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='MagnetLoop-uncertainty.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 reset();
})();
