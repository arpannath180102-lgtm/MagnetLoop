function curve15(i,anchor,t,k,amp){
 const x=anchor[1]/100,dt=t-anchor[0];
 if(i===3)return x*100+amp*(1-Math.exp(-k*dt));
 if(i===0)return 100*Math.min(1,x+k*dt);
 if(i===1)return 100*(1-Math.max(0,Math.cbrt(1-x)-k*dt)**3);
 // Solve for remaining core radius by bisection.
 const g=r=>1-3*r*r+2*r**3, target=g(Math.cbrt(1-x))+k*dt;
 let lo=0,hi=1;
 for(let j=0;j<55;j++){const r=(lo+hi)/2;if(g(r)>target)lo=r;else hi=r}
 return 100*(1-hi**3);
}
function size15(t,mass,load,hours,other,fill,n){
 const count=Math.floor(hours/(t+other)+1e-12);
 if(!count)return [0,null,null];
 const working=mass/(load*n*count);
 return [count,working,working*100/fill];
}
;(()=>{
 const [fits,arr]=@@RX15@@,ids=['nd15','fe15','mass15','load15','hours15','turn15','fill15','vessels15'];
 const f=(x,d=3)=>x===null?'—':x.toFixed(d);
 let csv='';
 function draw(){
   const j=$('feed15').selectedIndex,d=series[j][0],models=fits[j],i=[1,2,0][$('model15').selectedIndex];
   $('note15').textContent=j?'Yang Fig. 9c · approximate readings at 80 °C, 700 rpm. The first observation is at 3 h.':'Yadav Fig. 4e · printed bar labels at 80 °C. The first observation is at 2 h. The 6 h value differs from the abstract.';
   $('plot15').innerHTML=plot(d[0][0],d[d.length-1][0],j?20:80,j?36:102,[i,3].map(v=>t=>curve15(v,d[0],t,models[v][1],models[v][2])),d,'Contact time (h)','Nd leached (%)');
   $('stats15').innerHTML=tab('Model|k (1/h)|Plateau gain (pp)|Fit RMSE|Omission RMSE|Final error',models.map(([name,k,a,...rest])=>[name,f(k,5),f(a),...rest.map(v=>f(v))]));
   csv='';$('save15').disabled=true;
   const raw=ids.map(id=>$(id).value),v=raw.map(Number),[nd,fe,mass,load,hours,other,fill,n]=v;
   if(raw.some((s,k)=>!s.trim()||!(v[k]>=[0,0,.01,.01,.01,0,1,1][k]&&v[k]<=[100,100,1e7,5000,24,24,100,100][k]))||!Number.isInteger(n)){
     $('design15').innerHTML='<aside>Enter all inputs within their limits. Use whole vessels, positive loading and 1–100% fill.</aside>';return;
   }
   const rows=d.map(([t,y,z])=>{
     const sizes=size15(t,mass,load,hours,other,fill,n);
     return [t,y,z,...sizes,y<nd?'Nd low':z>fe?'Fe high':!sizes[0]?'No full batch':'Eligible'];
   });
   const first=rows.find(r=>r[6]==='Eligible');
   let msg='<aside>No sampled time meets both metal limits and fits the daily window.</aside>';
   if(first){
     msg='<div class="grid">'+[['Earliest eligible time',first[0]+' h'],['Batches per day, all vessels',first[3]*n],['Nominal m³ per vessel',f(first[5])]].map(([s,x])=>'<article><b>'+x+'</b>'+s+'</article>').join('')+'</div>';
     msg+='<p>Throughput sensitivity at this time, with the same fleet and loading</p>'+tab('Dry kg/day|Working m³ each|Nominal m³ each',[.5,1,2].map(a=>[f(mass*a,2),f(first[4]*a),f(first[5]*a)]));
   }
   $('design15').innerHTML=msg+tab('Time h|Nd %|Fe %|Batches/day each|Working m³ each|Nominal m³ each|Rule',rows.map(([t,y,z,b,w,r,s])=>[t,y,z,b,f(w),f(r),s]));
   csv=['study,Nd_min_pct,Fe_max_pct,kg_day,kg_m3,hours_day,turnaround_h,fill_pct,vessels,time_h,Nd_pct,Fe_pct,batches_per_vessel,working_m3_each,nominal_m3_each,status',...rows.map(row=>[j?'U08':'U03',...v,...row].join(','))].join('\n');
   $('save15').disabled=false;
 }
 function defaults(){const j=$('feed15').selectedIndex;[j?27:95,j ? 0.012 : 1,1000,50,24,1,80,2].forEach((v,i)=>$(ids[i]).value=String(v));draw()}
 $('feed15').oninput=()=>{const j=$('feed15').selectedIndex;$('nd15').value=j?'27':'95';$('fe15').value=j?'0.012':'1';draw()};
 $('model15').oninput=draw;for(const id of ids)$(id).oninput=draw;
 $('restore15').onclick=defaults;
 $('save15').onclick=()=>{if(!csv)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='MagnetLoop-batch.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 $('arr15').innerHTML=tab('Species|k at 30 °C|k at 60 °C|k at 80 °C|Refit kJ/mol|Reported kJ/mol|Δ kJ/mol',arr.map(([name,a,b,c,e,r,d])=>[name,a,b,c,f(e,2),f(r,2),f(d)]));
 defaults();
})();
