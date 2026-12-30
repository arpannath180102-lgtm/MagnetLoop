;(()=>{
 const groups=@@LOCAL14@@,mat=groups.flatMap((g,j)=>g.models.map(m=>[j,m]));
 const f=(v,n=2)=>v.toFixed(n);
 function render(){
   const [j,m]=mat[$('local14').selectedIndex],b=bin[j],g=groups[j];
   const best=b.models.reduce((a,c)=>a.cv<c.cv?a:c);
   const baseline=labelsM[b.models.indexOf(best)];
   const [x,t]=m.cross,min=Math.min(...b.data.map(r=>r[1]));
   const events=b.events.flatMap(r=>r.slice(1)).filter(v=>v!==null);
   $('cards14').innerHTML=[['Crossing K',f(t)],['Mole fraction of '+b.name.split(' + ')[1],f(x,4)],['Held-out RMSE (K)',f(m.cv)]].map(([s,v])=>'<article><b>'+v+'</b>'+s+'</article>').join('');
   const curve=u=>m.curve[Math.round(u*500)];
   const px=76+610*x,py=260-220*(t-230)/110;
   $('plot14').innerHTML=plot(0,1,230,340,[curve,u=>liquid(b,best,u)],b.data,'Mole fraction of '+b.name.split(' + ')[1],'Liquidus (K)').replace('</g></svg>','<path d="M'+px+' '+(py-6)+'l6 6 -6 6 -6 -6Z" fill="#753278"/></g></svg>');
   $('flag14').textContent=baseline+' baseline held-out RMSE is '+f(best.cv)+' K. '+(t>min?'Warning. The fitted minimum is '+f(t-min)+' K above the coldest measured liquidus. ':'The coldest measured liquidus is '+f(min)+' K. ')+(events.length?'Separate S7 events span '+f(Math.min(...events))+'–'+f(Math.max(...events))+' K. '+(t<Math.min(...events)||t>Math.max(...events)?'The crossing is outside this span.':'The crossing is inside this span.'):'S7 provides no thermal event for this pair. The crossing is unconfirmed.');
   $('scores14').innerHTML=tab('Model|Fit RMSE K|Held-out RMSE K|Crossing K|x₂',[...b.models,...g.models].map((r,i)=>[r.name||labelsM[i],f(r.rmse),f(r.cv),f(r.cross[1]),f(r.cross[0],4)]));
   const rows=b.data.map(([u,y],i)=>[u,y,m.fit[i],m.loo[i],m.loo[i]-y]);
   $('detail14').innerHTML='<p>Parameters p₁₂ and p₂₁ are '+m.p.map(x=>f(x,5)).join(' and ')+'. Leaving out one point moves the crossing through '+m.span.map(x=>f(x)).join('–')+' K. This range tests sensitivity to observations.</p>'+tab('x₂|Observed K|Fit K|Held-out K|Error K',rows.map(r=>r.map(x=>f(x))));
   $('csv14').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['system,model,x2,observed_K,fit_K,heldout_K,error_K',...rows.map(r=>[b.name,m.name,...r].join(','))].join('\n')],{type:'text/csv'}));a.download='MagnetLoop-liquidus.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 }
 const ids=['margin14','vis14','water14'];
 function screen(){
   const raw=ids.map(id=>$(id).value),[margin,vis,water]=raw.map(Number);
   if(raw.some((v,i)=>!v.trim()||!(+v>=0&&+v<=[100,10000,100][i]))){$('screen14').innerHTML='<aside>Enter a margin and water limit from 0 to 100, and viscosity from 0 to 10,000.</aside>';return}
   $('screen14').innerHTML=tab('1:1 system|Margin K|mPa s|g/cm³|Initial mol%|Water contact mol%|HCl contact mol%|Decision',groups.map(({contact},i)=>{
     const b=bin[i],d=298-b.data.find(r=>r[0]===.5)[1],fail=[];
     if(d+1e-10<margin)fail.push('margin');
     if(contact[0]>vis)fail.push('viscosity');
     if(contact[4]>water)fail.push('water');
     return [b.name,f(d),...contact.slice(0,5),(fail.length?'Outside limits · '+fail.join(', '):'Within limits')+(contact[5]?' · separation warning':'')];
   }));
 }
 function reset(){ids.forEach((id,i)=>$(id).value=String([10,50,20][i]));screen()}
 for(const id of ids)$(id).oninput=screen;
 $('reset14').onclick=reset;$('local14').oninput=render;reset();render();
})();
