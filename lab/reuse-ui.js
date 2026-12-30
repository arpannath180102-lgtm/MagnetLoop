;(()=>{
const pts=@@PTS12@@, inputs=['loss12','carry12','floor12','price12','wash12'];
const f=(x,d=3)=>x.toFixed(d);
const table=(header,rows)=>'<div class="scroll"><table><thead><tr>'+header.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
let csv='';
function draw(){
 const p=inputs.map(id=>$(id).value);
 csv='';$('export12').disabled=true;$('trace12').innerHTML='';
 if(p.some((x,i)=>x.trim()===''||!Number.isFinite(+x)||+x<0||+x>[99,100,100,1e6,1e6][i])){
 $('result12').innerHTML='<aside>Fill every field. Loss must be 0–99%, other percentages 0–100% and costs 0–1,000,000.</aside>';return}
 const [loss,carry,floor,price,wash]=p.map(Number);
 const run=(n,k=0,c=carry)=>campaign12(pts,n,loss/100,c/100,price,wash,k);
 const rows=pts.map((_,i)=>run(i+1));
 const pick=(k,c)=>pts.map((_,i)=>run(i+1,k,c)).filter(a=>a.yieldPct>=floor).sort((a,b)=>a.unit-b.unit||a.n-b.n)[0];
 const label=a=>a?(a.n===1?'Every batch':'Every '+a.n+' batches'):'No feasible schedule';
 const best=pick(0,carry),idx=$('interval12').selectedIndex,r=rows[idx];
 function threshold(k){
   if(run(r.n,k,0).yieldPct>=floor)return '0%';
   if(run(r.n,k,100).yieldPct<floor)return 'unattainable';
   let lo=0,hi=100;
   for(let j=0;j<45;j++){
     const mid=(lo+hi)/2;
     if(run(r.n,k,mid).yieldPct>=floor)hi=mid;else lo=mid;
   }
   return f(Math.ceil(hi*100)/100,2)+'%';
 }
 const shifts=[-1,1].map(k=>pick(k,carry));
 $('result12').innerHTML='<div class="grid"><article>Lowest eligible partial cost<b>'+label(best)+'</b>'+(best?'$'+f(best.unit,4)+' per mmol stripped':'Review the recovery floor')+'</article><article>Without Nd carryover<b>'+label(pick(0,0))+'</b>Same prices and recovery floor</article><article>Full availability after losses<b>'+label(pick(0,100))+'</b>Same prices and recovery floor</article></div>'+
 '<p>One-pixel sensitivity gives <strong>'+label(shifts[0])+'</strong> at lower readings and <strong>'+label(shifts[1])+'</strong> at upper readings.</p>'+
 table('Replace after|Strip recovery %|±1 pixel range %|Fresh organic L|Partial USD|USD/mmol|Meets floor',rows.map(a=>[a.n,f(a.yieldPct,2),f(run(a.n,-1).yieldPct,2)+'–'+f(run(a.n,1).yieldPct,2),f(a.solvent,2),f(a.cost,2),f(a.unit,4),a.yieldPct>=floor?'Yes':'No']));
 $('trace12').innerHTML='<p><strong>Minimum residual Nd availability for this interval</strong> · '+threshold(0)+' at central readings, '+threshold(-1)+' at lower readings and '+threshold(1)+' at upper readings. Thresholds round upward to 0.01 percentage point.</p><p>Replace after '+r.n+' · '+60/r.n+' campaigns. Across 60 batches, '+f(r.delivered)+' mmol reaches the strip, '+f(r.raff)+' stays in raffinate and '+f(r.out)+' leaves uncredited. Peak loading is '+f(r.peak,4)+' mmol/L.</p>'+
 table('Use|E %|S %|Opening|Loaded|Stripped|Raffinate|Uncredited|Closing',r.rows.map(row=>row.map((v,j)=>j===0?v:f(v,j<3?1:5))));
 csv=['interval,loss_pct,available_pct,floor_pct,usd_L,usd_wash,feed_mmol_60,strip_mmol_60,raff_mmol_60,uncredited_mmol_60,fresh_L_60,usd_60,usd_per_mmol,recovery_pct,low_pct,high_pct,eligible,use,E_pct,S_pct,opening_mmol,loaded_mmol,strip_mmol,raff_mmol,uncredited_mmol,closing_mmol',
 ...rows.flatMap(a=>a.rows.map(row=>[a.n,loss,carry,floor,price,wash,24,a.delivered,a.raff,a.out,a.solvent,a.cost,a.unit,a.yieldPct,run(a.n,-1).yieldPct,run(a.n,1).yieldPct,a.yieldPct>=floor,...row].join(',')))].join('\n');
 $('export12').disabled=false;
}
function reset(){inputs.forEach((id,i)=>$(id).value=String([2,0,80,5,0.5][i]));$('interval12').selectedIndex=5;draw()}
for(const id of [...inputs,'interval12'])$(id).oninput=draw;
$('reset12').onclick=reset;
$('export12').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='MagnetLoop-reuse.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
reset()
})();
