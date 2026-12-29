const series=@@SERIES@@,ratios=@@RATIOS@@,thermo=@@THERMO@@,bounds=@@BOUNDS@@;
function tab(h,rows){return '<div class="scroll"><table><tr>'+h.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>'}
function plot(x0,x1,y0,y1,curves,points,xlabel,ylabel){
 const X=x=>76+610*(x-x0)/(x1-x0),Y=y=>260-220*(y-y0)/(y1-y0);
 let svg='<svg viewBox="0 0 740 330" role="img" aria-label="'+ylabel+' against '+xlabel+'"><g font-size="13" fill="#23434b"><text x="15" y="20">'+ylabel+'</text><text x="375" y="316" text-anchor="middle">'+xlabel+'</text>';
 for(let i=0;i<=5;i++){let x=76+122*i,y=260-44*i;svg+='<path stroke="#dce6e4" d="M76 '+y+'H686 M'+x+' 40V260"/><text x="60" text-anchor="end" y="'+(y+4)+'">'+Number((y0+(y1-y0)*i/5).toFixed(1))+'</text><text text-anchor="middle" x="'+x+'" y="283">'+Number((x0+(x1-x0)*i/5).toFixed(2))+'</text>'}
 curves.forEach((fn,i)=>{let path=[];for(let n=0;n<=500;n++){let x=x0+(x1-x0)*n/500;path.push(X(x)+','+Y(fn(x)))}svg+='<polyline fill="none" stroke-width="2.5" stroke="'+(i?'#bd6420':'#007466')+'" stroke-dasharray="'+(i?'6 5':'none')+'" points="'+path.join(' ')+'"/>'});
 for(let [x,y] of points)svg+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="#112f38" stroke="white"><title>'+x.toFixed(3)+' · '+y.toFixed(2)+'</title></circle>';
 return svg+'</g></svg>'
}
function kinetics(){
 const j=$('source').selectedIndex,[d,fit]=series[j],[[t0,y0]]=d,end=d[d.length-1],goal=+$('target').value;
 const [lin,sat]=fit,L=x=>y0+lin[2]*(x-t0),S=x=>y0+sat[2]*(1-Math.exp(-sat[1]*(x-t0)));
 const row=d.find(r=>r[1]>=goal);
 $('pick').textContent=$('target').value===''||!(goal>=0&&goal<=100)?'Enter 0–100%.':row?'First qualifying sample · '+row[0]+' h, '+(j?'approximately ':'')+row[1]+'% Nd and '+row[2]+'% Fe.':'No sampled time meets this target. No extrapolation applied.';
 $('fitplot').innerHTML=plot(t0,end[0],Math.floor(y0)-1,Math.ceil(Math.max(L(end[0]),S(end[0]),end[1]))+1,[S,L],d,'Contact time (hours)','Nd transfer (%)');
 $('basis').textContent=j?'U08 · Yang Fig. 9c, p. 6. Approximate readings from the two scales of the broken axis. Carbonyl residue, EG:maleic acid 2:1 at 80 °C, 700 rpm and L:S 125:1.':'U03 · Yadav Fig. 4e, p. 6. Printed labels from the choline chloride–malonic acid screen on alkali-digested and roasted magnets. From 6 to 10 h, Nd transfer gains 0.5 percentage points and Fe gains 0.3. The uncertainty of this difference remains unresolved.';
 const out=d.map(([t,n,f],i)=>[t,n,f,S(t).toFixed(2),(n-S(t)).toFixed(2),i?((n-d[i-1][1])/(t-d[i-1][0])).toFixed(2):'']);
 $('measure').innerHTML=tab('Hours|Nd %|Fe %|Fitted Nd %|Residual (pp)|Interval gain (pp/h)',out);
 $('validation').innerHTML=tab('Model|k (1/h)|Fit RMSE (pp)|Last point predicted %|Absolute error (pp)',fit.map(([m,k,b,r,p,e])=>[m,k||'—',r,p,e]));
 $('robust').textContent='Final observation at '+end[0]+' h = '+end[1]+'% Nd. '+(j?'A two-pixel sensitivity check gives k values from '+bounds.join(' to ')+' per hour. These are reading scenarios, not a confidence interval.':'The linear holdout prediction exceeds 100%. Its constant slope is implausible near the end of this series.');
 $('down').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['source,method,h,Nd_pct,Fe_pct,fitted_Nd_pct,residual_pp,gain_pp_h',...out.map(r=>[j?'U08':'U03',j?'digitised':'label',...r].join(','))].join('\n')],{type:'text/csv'}));a.download='kinetics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function phase(){
 let i=$('ratio').selectedIndex,j=$('fusion').selectedIndex,rows=thermo.slice(j*6,j*6+6),[T,H,x,E,r,l,g]=rows[i];
 const B=(u,t,h)=>u<=0?0:1/(1/t-8.314462618*Math.log(u)/h),liq=z=>Math.max(B(z,411.9,26900),B(1-z,T,H))-273.15;
 $('phaseResult').innerHTML=[[l.toFixed(1)+' °C','Ideal liquidus at '+r+':1'],[E.toFixed(2)+' K','Ideal eutectic temperature'],[(x*100).toFixed(3)+' mol%','Maleic acid at ideal eutectic']].map(([a,b])=>'<article><b>'+a+'</b>'+b+'</article>').join('');
 $('phaseplot').innerHTML=plot(0,1,-20,150,[liq,()=>80],[[1/(r+1),l]],'Maleic acid mole fraction','Ideal liquidus (°C)');
 $('threshold').textContent='At '+r+':1 and 80 °C, avoiding supersaturation with respect to pure solid maleic acid requires γMA ≤ '+g.toFixed(3)+' within this simplified model.';
 $('mixtures').innerHTML=tab('EG:MA|≈ Nd %|≈ η at 25 °C|≈ η at 80 °C|Ideal liquidus °C',ratios.map(([n,...v],a)=>[n+':1',...v,rows[a][5].toFixed(1)]))
}
$('source').onchange=()=>{$('target').value=$('source').selectedIndex?27:95;kinetics()};$('target').oninput=kinetics;$('fusion').onchange=phase;$('ratio').onchange=phase;kinetics();phase()
