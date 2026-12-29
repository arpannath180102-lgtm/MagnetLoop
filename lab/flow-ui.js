const flowIds=['pq','pf','pratio','pn','pflux','ptr'],defaults6=[1,4.39,2,3,4,1];
function diagram(n,q,o){
 const w=310+n*125,mid=w/2;
 let s='<svg style="min-width:'+w+'px" viewBox="0 0 '+w+' 186" role="img" aria-label="Aqueous flow from stage one to raffinate. Organic flows back from the last stage."><defs><marker id="tip6" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse"><path d="M0 0L6 3L0 6Z" fill="#365764"/></marker></defs><g font-size="14" fill="#163e46" text-anchor="middle"><text x="'+mid+'" y="17">Aqueous · '+q+' m³/h →</text><text x="'+mid+'" y="177">← Organic · '+Number(o.toPrecision(5))+' m³/h</text>';
 for(let i=0;i<=n;i++){
  let x=140+125*i;
  s+='<path d="M'+(x-24)+' 62h49" stroke="#246c9c" stroke-width="2" marker-end="url(#tip6)"/><path d="M'+(x+25)+' 122h-49" stroke="#a25733" stroke-width="2" marker-end="url(#tip6)"/>';
  if(i<n)s+='<rect x="'+(x+26)+'" y="35" width="74" height="113" rx="10" fill="#d3eee2"/><text x="'+(x+63)+'" y="96">Stage '+(i+1)+'</text>';
 }
 return s+'<text x="60" y="66">Leachate</text><text x="60" y="126">To stripping</text><text x="'+(w-75)+'" y="66">Raffinate</text><text x="'+(w-75)+'" y="126">Lean solvent</text></g></svg>'
}
function processView(){
 const inputs=flowIds.map(i=>$(i).value),v=inputs.map(Number),[q,F,R,N,J,trains]=v;
 let b;try{b=study(...v)}catch(e){$('pout').hidden=true;$('perror').textContent=e.message;$('csv6').disabled=true;return}
 $('perror').textContent='';$('pout').hidden=false;$('csv6').disabled=false;
 const {sol,ref}=b,num=x=>Number(x.toPrecision(5)),calc=x=>x===null?'Outside curve':num(x);
 const reference=bank(4.39,2,3);
 const table6=(h,t)=>tab(h,t.map(row=>row.map(x=>typeof x==='number'?num(x):x)));
 $('pcards').innerHTML=[[sol?num(sol.r*1000)+' mg/L':'Outside curve','Model raffinate · combined REEs'],[sol?num(sol.y*b.org)+' kg/h':'—','REE transfer to solvent'],[num(b.total)+' m³','All extraction mixers · working volume']].map(([x,y])=>'<article><b>'+x+'</b>'+y+'</article>').join('');
 $('diagram6').innerHTML=diagram(N,q,b.org);
 const stageHead='Stage|Aq in g/L|Aq out g/L|Org in g/L|Org out g/L|REE transferred kg/h';
 const st=sol?sol.st.map(([i,a,x,d,y])=>[i,a,x,d,y,q*(a-x)]):[];
 $('pstage').innerHTML=sol?table6(stageHead,st):'<aside>The stage solution would require extrapolation beyond the digitised equilibrium curve. Hydraulic estimates remain available. Try a higher organic flow or another stage.</aside>';
 $('pcheck').textContent=sol?'Model extraction = '+sol.pct.toFixed(5)+'%. Maximum numerical stage imbalance = '+Math.max(...sol.st.map(z=>Math.abs(q*z[5]))).toExponential(2)+' kg/h. '+(b.spread.every(x=>x!==null)?'Shifting the five markers together by ±3 pixels on each axis gives '+num(Math.min(...b.spread)*1000)+'–'+num(Math.max(...b.spread)*1000)+' mg/L raffinate. This is a reading sensitivity only.':'Some marker shifts fall outside the curve.'):'';
 const ch='Stages|Raffinate mg/L|Extraction %|Mixers m³|Area m²';
 const cr=b.compare.map((a,i)=>[i+1,a?a.r*1000:'Outside curve',a?a.pct.toFixed(5):'—',b.working*trains*(i+1),b.area*trains*(i+1)]);
 $('pcount').innerHTML=table6(ch,cr);
 $('palert').textContent='Reference check at 4.39 g/L and O/A = 2 with three ideal stages: '+(reference.r*1000).toFixed(2)+' mg/L predicted versus 34 mg/L reported. Use the reported value for the reference balance. Additional displayed digits help compare calculations and do not imply analytical precision.';
 const sh='Equipment or stream|Unit|Per unit|Count|Total';
 const sr=[['Extraction mixers','m³',b.working,N*trains,b.total],['Extraction settlers','m²',b.area,N*trains,b.totalArea],['Strip contactors','m³',b.strip,trains,b.strip*trains],['Circulating organic','m³/h',b.org/trains,trains,b.org],['0.2 M strip solution','m³/h',b.org/trains,trains,b.org],['Gross sodium oxalate','kg/h',b.charge/trains,trains,b.charge]];
 $('psize').innerHTML=table6(sh,sr);
 $('pfluxnote').textContent='With the current flows, changing assumed flux from 3 to 5 m³/m²/h changes total extraction settler area from '+num(N*b.flow/3)+' to '+num(N*b.flow/5)+' m². Organic circulation is not fresh solvent consumption.';
 const rh='Metal|Feed|Raffinate|Loaded organic|Residual|Depletion %';
 $('prefs').innerHTML=table6(rh,ref.rows);
 $('poxide').textContent='Table 4 gives '+num(ref.feed)+' kg/h of Nd + Pr + Dy entering and '+num(ref.raff)+' kg/h in raffinate, or '+ref.pct.toFixed(2)+'% depletion. Measured loaded-organic concentrations imply '+num(ref.loaded)+' kg/h of these metals. At quantitative conversion this corresponds to '+num(ref.oxide)+' kg/h as RE₂O₃ equivalent and a theoretical '+num(ref.minimum)+' kg/h of sodium oxalate for REEs alone. These figures exclude Fe demand and process losses.';
 $('pknots').innerHTML=table6('Aqueous g/L|Organic g/L',knots);
 $('csv6').onclick=()=>{const rows=[['Yu U05 simulated case'],['Feed m3/h','Feed g/L','O/A','Stages','Flux m3/m2/h','Trains'],v,['Ideal stages only',sol?'solved':'outside equilibrium curve'],stageHead.split('|'),...st,[],ch.split('|'),...cr,[],sh.split('|'),...sr,[],['Table 4 reference fixed 4.39 g/L O/A 2 N 3 kg/h'],rh.split('|'),...ref.rows,['RE2O3 equivalent kg/h',ref.oxide],['Minimum sodium oxalate kg/h RE only',ref.minimum],['Assumptions','15 min per extraction mixer','30 min strip','0.2 M strip solution','Strip O/A 1','No phase recycle inside settlers'],['DOI','10.1016/j.hydromet.2023.106209']];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download='circuit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
for(let id of flowIds)$(id).oninput=processView;
$('preset6').onclick=()=>{flowIds.forEach((id,i)=>$(id).value=defaults6[i]);processView()};processView();
