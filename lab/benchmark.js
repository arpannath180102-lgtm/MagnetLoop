const ML=@@ML@@;
function updateBenchmark(){
 const metal=$('elementML').selectedIndex,common=1-$('scopeML').selectedIndex,fmt=x=>x.toFixed(metal?4:2),methods=ML.algos;
 const cases=ML.summary.filter(r=>r[0]===metal&&r[1]===common).sort((a,b)=>a[4]-b[4]);
 const maximum=Math.max(...cases.map(r=>r[4]));
 $('maeChart').innerHTML=cases.map(r=>'<div style="display:flex;align-items:center;gap:12px;margin:9px 0;font-size:14px"><span style="width:36%;max-width:200px">'+methods[r[2]]+'</span><span style="flex:1;background:#f0f3f4"><span style="display:block;height:15px;background:'+([2,3].includes(r[2])?'#007965':'#425978')+';width:'+100*r[4]/maximum+'%"></span></span><b>'+fmt(r[4])+'</b></div>').join('');
 $('mlFinding').textContent=common?(metal?'For Fe, carrying over the measured midpoint gave the smallest average absolute error. The mean-change rule had a slightly lower RMSE.':'One measured midpoint plus the mean temperature change reduced Nd error from 4.45 to 1.44 points versus the temperature mean. It improved on simply copying the midpoint for four of six mixtures.'):(metal?'Fixed ridge gave the lowest Fe MAE, but the temperature mean had slightly lower RMSE. The largest ridge miss exceeded one percentage point.':'Neither ridge model improved on the temperature mean across all 18 Nd readings. The main failure was the held-out citrate pair.');
 $('metricsML').innerHTML=tab('Method|Cases|MAE|RMSE|Largest miss',cases.map(r=>[methods[r[2]],r[3],...r.slice(4,7).map(fmt)]));
 $('bootML').innerHTML=tab('Comparison|MAE saved|Resampled range|Pairs improved',ML.comparisons.filter(r=>r[0]===metal&&r[3]===common).map(r=>[methods[r[1]]+' → '+methods[r[2]],fmt(r[4]),fmt(r[5])+' to '+fmt(r[6]),r[7]+'/6']));
 const sel=$('methodML');
 if(!common&&sel.selectedIndex>2)sel.selectedIndex=0;
 if(sel.options)for(let h of [3,4])sel.options[h].disabled=!common;
 const pair=['EG:CA','EG:MA','EG:MAL','PRO:MA','GLY:MA','GLY:MAL'][$('caseML').selectedIndex],algo=[4,0,1,2,3][sel.selectedIndex];
 const rows=ML.answers.filter(r=>r[0]===metal&&r[1]===pair&&r[3]===algo&&(!common||r[2]!==80));
 const alpha=ML.selections.find(r=>r[0]===(metal?'Fe':'Nd')&&r[1]===pair)[2];
 $('detailsML').textContent=pair+' · '+methods[algo]+(algo===4?' · selected penalty '+alpha:'')+([2,3].includes(algo)?' · measured 80 °C transfer '+ML.answers.find(r=>r[0]===metal&&r[1]===pair&&r[2]===80)[4]+'%':' · no measurements from this mixture used for prediction');
 $('exampleML').innerHTML=tab('°C|Measured %|Predicted %|Error (pp)|Reduced training range %',rows.map(r=>[r[2],r[4],fmt(r[5]),fmt(r[5]-r[4]),fmt(r[6])+' to '+fmt(r[7])]));
}
function feGuard(){
 const v=$('ceilingML').value,c=+v;
 if(v===''||!(c>=0&&c<=100)){$('feML').textContent='Choose a ceiling between 0 and 100%.';return}
 $('feML').innerHTML=tab('Fe model|Passes predicted|False passes|False rejections|Correct / 12',ML.algos.map((name,a)=>{
 const d=ML.answers.filter(r=>r[0]===1&&r[2]!==80&&r[3]===a);
 const pass=r=>r[5]<=c+1e-12,fp=d.filter(r=>pass(r)&&r[4]>c).length,fn=d.filter(r=>!pass(r)&&r[4]<=c).length;
 return [name,d.filter(pass).length,fp,fn,12-fp-fn]}))
}
for(let id of ['caseML','methodML','scopeML','elementML'])$(id).onchange=updateBenchmark;
$('ceilingML').oninput=feGuard;
$('exportML').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['metal,pair,test_C,method,measured_pct,predicted_pct,error_pp,reduced_train_min,reduced_train_max',...ML.answers.map(([i,s,t,k,y,p,l,h])=>[i?'Fe':'Nd',s,t,ML.algos[k],y,p,p-y,l,h].join(','))].join('\n')],{type:'text/csv;charset=utf-8'}));a.download='ml_predictions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
updateBenchmark();feGuard()
