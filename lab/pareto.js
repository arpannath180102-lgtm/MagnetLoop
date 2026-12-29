;(()=>{
const idx=id=>$(id+'9').selectedIndex,units=['°C','°C','h','°C'],limits=[.03,.03,.01,1],extra=[[],[0],[1],[2],[0,1,2]];
function read(id,required=false){
 const el=$(id),v=Number(el.value);
 if(el.validity?.badInput||!Number.isFinite(v)||v<0||v>(required?100:1e12)||(required&&el.value===''))throw Error('Supply limits from 0 to 100 and non-negative process values up to 10¹².');
 return el.value===''?null:v
}
function solve(g,cap,min,risk,temp,extras){
 const rows=groups[g].map(([src,loc,name,t,n,f,h],i)=>{
 let nd=Math.round(n*10000),fe=Math.round(f*10000);
 if(risk){nd-=g===3?500:50;fe+=Math.round(h*10000)}
 if(risk===2&&g===3&&name==='EG:MA'){nd=Math.min(nd,972250);fe=Math.max(fe,11250)}
 nd/=10000;fe/=10000;
 const vals=[0,1,2].map(k=>read('p9_'+g+'_'+i+'_'+k));
 const vec=[-nd,fe,...(temp?[t]:[]),...extra[extras].map(k=>vals[k])];
 return {i,src,loc,name,t,n,f,nd,fe,vals,vec,ok:nd>=min&&fe<=cap,label:name+' · '+t+' '+units[g]}
 });
 const pool=rows.filter(x=>x.ok);
 const gaps=pool.filter(x=>x.vec.includes(null)).length;
 for(const a of rows){
 a.dom=a.ok&&!gaps?pool.filter(b=>b.vec.every((v,k)=>v<=a.vec[k])&&b.vec.some((v,k)=>v<a.vec[k])).map(b=>b.i+1):[];
 a.status=!a.ok?'excluded':gaps?'pending':a.dom.length?'dominated':'frontier'
 }
 const front=pool.filter(a=>a.status==='frontier').sort((a,b)=>b.nd-a.nd||a.fe-b.fe||a.i-b.i);
 return {rows,pool,gaps,front}
}
function render(){
 const g=idx('series'),r=idx('risk'),t=idx('temp'),e=idx('extras');
 for(let j=0;j<4;j++)$('form9'+j).hidden=j!==g;
 $('source9').textContent=context[g];
 $('download9').disabled=true;
 for(const id of ['stats9','table9','plot9'])$(id).innerHTML='';
 try{
 const cap=read('cap9',true),min=read('min9',true);
 const {rows,pool,gaps,front}=solve(g,cap,min,r,t,e),best=front[0];
 const printed=solve(g,cap,min,0,t,e);
 const changed=printed.pool.length-pool.length;
 $('stats9').innerHTML=[[pool.length+' / '+rows.length,'Feasible conditions'],[gaps?'Pending':front.length,'Pareto frontier'],[changed,'Excluded by stress test']].map(([x,y])=>'<article><b>'+x+'</b>'+y+'</article>').join('');
 if(gaps)$('optional9').open=true;
 const fallback=rows.filter(x=>x.nd>=min).sort((a,b)=>a.fe-b.fe)[0];
 $('finding9').textContent=gaps?'Ranking paused. Complete the selected process data for '+gaps+' feasible condition(s).':best?'Highest Nd on the frontier • '+best.label+' gives '+best.nd+'% Nd transfer and '+best.fe+'% Fe transfer ('+(100-best.fe).toFixed(4)+'% Fe rejection). '+(changed?'Check the excluded rows against the printed values.':''):fallback?'No feasible point. The lowest Fe limit that meets this Nd target is '+fallback.fe+'% ('+fallback.label+').':'No reported condition reaches this Nd target. The maximum is '+Math.max(...rows.map(x=>x.nd))+'%.';
 if(front.length){
 const high=Math.max(...front.map(x=>x.nd));
 $('plot9').innerHTML='<h3>Frontier by Nd transfer</h3><small>Bar lengths are relative to the highest feasible Nd transfer. Labels show the actual percentages.</small>'+front.map(x=>'<div style="display:grid;grid-template-columns:165px 1fr 155px;align-items:center;gap:10px;min-width:500px;margin:9px 0"><strong>'+x.label+'</strong><div style="background:#e2ebe7;border-radius:4px"><div style="height:15px;border-radius:4px;background:'+(x===best?'#006557':'#548a88')+';width:'+100*x.nd/high+'%"></div></div><span>'+x.nd+'% Nd · '+x.fe+'% Fe</span></div>').join('')
 }
 $('table9').innerHTML=tab('Row|Condition|Nd %|Fe %|Screen Nd %|Screen Fe %|Decision|Dominated by row'+(e?'|DES kg|USD|kg CO₂e':''),rows.map(x=>[x.i+1,x.label,x.n,x.f,x.nd,x.fe,x.status,x.dom.join(', ')||'—',...(e?x.vals.map(v=>v??'—'):[])]));
 const csv=[['series','row','source','locator','solvent','setting','unit','Nd_pct','Fe_pct','screen_Nd_pct','screen_Fe_pct','min_Nd_pct','max_Fe_pct','basis','min_setting','additional_min_per_kg_Nd','DES_kg_per_kg_Nd','USD_per_kg_Nd','kg_CO2e_per_kg_Nd','status','dominator_rows','highest_Nd_choice'],...rows.map(x=>[g+1,x.i+1,x.src,x.loc,x.name,x.t,units[g],x.n,x.f,x.nd,x.fe,min,cap,['printed','rounding','envelope'][r],t,['none','DES','USD','CO2e','all'][e],...x.vals,x.status,x.dom.join('|'),x===best])].map(a=>a.join(',')).join('\r\n');
 $('download9').disabled=false;
 $('download9').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='MagnetLoop-decisions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 }catch(err){$('finding9').textContent=err.message}
}
function defaults(){ $('cap9').value=limits[idx('series')];$('min9').value=0;render() }
$('reset9').onclick=()=>{for(const k of ['risk9','temp9','extras9'])$(k).selectedIndex=0;defaults()};
$('series9').oninput=defaults;
for(const id of ['cap9','min9','risk9','temp9','extras9'])$(id).oninput=render;
groups.forEach((group,g)=>group.forEach((_,i)=>[0,1,2].forEach(k=>$('p9_'+g+'_'+i+'_'+k).oninput=render)));
defaults()
})();
