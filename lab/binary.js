const bin=@@BINARY@@,labelsM=['Ideal','Symmetric','Asymmetric'];
function liquid(b,m,x){
 const [a,c]=m.p,v=[x*x*(a+c*(3-4*x)),(1-x)**2*(a+c*(1-4*x))];
 return Math.max(...[1-x,x].map((z,i)=>z===0?0:1/(1/b.tm[i]-8.314462618*(Math.log(z)+v[i])/b.hf[i])))
}
function changeMix(){
 const j=$('pair').selectedIndex,b=bin[j],ms=b.models,n=$('choice').selectedIndex-1,k=n<0?ms.map(m=>m.cv).indexOf(Math.min(...ms.map(m=>m.cv))):n,m=ms[k],x=+$('frac').value,T=+$('ambient').value+273.15,ok=$('ambient').value!==''&&T>=223.15&&T<=343.15;
 const predicted=liquid(b,m,x),at=b.data.findIndex(row=>Math.abs(row[0]-x)<1e-8),z=b.name.split(' + '),fixed=t=>t.toFixed(2),obs=at>=0?b.data[at][1]:x===0?b.tm[0]:x===1?b.tm[1]:null;
 $('fractionLabel').textContent='Mole fraction of '+z[1]+' · '+fixed(x)+'   /   '+z[0]+' · '+fixed(1-x);
 $('cards').innerHTML=[[fixed(predicted)+' K',labelsM[k]+' liquidus'],[obs===null?'—':fixed(obs)+' K','S6 value at this composition'],[ok?fixed(T-predicted)+' K':'—','Temperature minus model liquidus']].map(([value,label])=>'<article><b>'+value+'</b>'+label+'</article>').join('');
 $('interpret').textContent=ok?'At '+fixed(T)+' K, the selected temperature is '+(T>predicted?'above':T<predicted?'below':'on')+' the model boundary.'+(obs!==null?' It is '+fixed(Math.abs(T-obs))+' K '+(T>=obs?'above':'below')+' the reported boundary.':' No direct S6 value here.')+(Math.abs(T-predicted)<m.cv?' The model margin is smaller than its held-out RMSE.':''):'Enter a temperature between −50 and 70 °C.';
 let plotHtml=plot(0,1,220,350,[u=>liquid(b,m,u),u=>liquid(b,ms[0],u)],b.data,'Mole fraction of '+z[1],'Liquidus (K)');
 const X=76+610*x,Y=t=>260-220*(t-220)/130;
 $('binPlot').innerHTML=plotHtml.replace('</g></svg>',(ok?'<path stroke="#5b639b" stroke-width="1.8" d="M76 '+Y(T)+'H686"/>':'')+'<circle cx="'+X+'" cy="'+Y(predicted)+'" r="9" fill="none" stroke-width="2" stroke="#be3248"/></g></svg>');
 $('scores').innerHTML=tab('Model|a|b|Fit RMSE (K)|Held-out RMSE (K)',ms.map((e,i)=>[(i===k?'● ':'')+labelsM[i],...e.p.map(v=>v.toFixed(3)),fixed(e.rmse),fixed(e.cv)]));
 $('takeaway').textContent=['The asymmetric fit has the lowest overall held-out error. At 1:1, however, the simpler symmetric fit misses by 2.80 K versus 6.98 K for the asymmetric fit. Use the measured value where available.','The asymmetric fit lowers the training error by only about 0.01 K. Its held-out error rises by about 1.73 K. The simpler symmetric model predicts omitted compositions better overall.','The ideal reference already predicts within about 1.82 K RMSE. The asymmetric fit reduces this by only 0.22 K. Small differences should be checked against experimental uncertainty.'][j];
 $('checks').innerHTML=tab('x₂|Method|Observed K|Fitted K|Withheld K|Δ K',b.data.map(([x,t,_,method],i)=>[fixed(x),method,fixed(t),fixed(m.fit[i]),fixed(m.loo[i]),fixed(m.loo[i]-t)]));
 const events=b.events.flatMap(row=>row.slice(1)).filter(v=>v!=null);
 $('event').innerHTML='<p>The selected model places the crossing at <b>'+fixed(m.cross[1])+' K</b> and x₂ = '+m.cross[0].toFixed(3)+'. '+(k?'Leaving out one composition at a time moves the estimate over '+m.rangeK.map(fixed).join('–')+' K. This range measures sensitivity to the available samples.':'The ideal curve uses only pure component inputs.')+'</p>'+(events.length?'<p>Table S7 reports DSC events from '+fixed(Math.min(...events))+' to '+fixed(Math.max(...events))+' K. The selected crossing falls '+(m.cross[1]<Math.min(...events)||m.cross[1]>Math.max(...events)?'outside':'within')+' that span. '+(j===1?'Several mixtures exhibit two events. Their temperatures are kept separate. ':'')+'These events were excluded from fitting and come from the same study.</p>':'<p>Table S7 contains no TOPO–thymol event series. The crossing is a model estimate only.</p>');
 $('props').textContent='Component order '+b.name+'. Melting temperatures '+b.tm.join(' and ')+' K. Enthalpies of fusion '+b.hf.map(x=>x/1000).join(' and ')+' kJ/mol.';
 $('predCsv').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['pair,model,x2,observed_K,fit_K,withheld_K,error_K',...ms.flatMap((v,l)=>b.data.map(([x,t],i)=>[b.name,labelsM[l],x,t,v.fit[i],v.loo[i],v.loo[i]-t].join(',')))].join('\n')],{type:'text/csv'}));a.download='liquidus_predictions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
}
for(const id of ['choice','pair','frac','ambient'])$(id).oninput=changeMix;
changeMix();
