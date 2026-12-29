;(()=>{
const [h,m,c]=@@REVIEW11@@;
const keys=['Dy','Nd','Pr','Tb'], fmt=x=>+x.toFixed(4);
function path(){
 const [el,ex,st]=h.find(x=>x[0]===keys[$('metal11').selectedIndex]);
 const mass=+$('grams11').value,goal=+$('goal11').value,area=$('flow11');
 if(!(mass>=.01&&mass<=1e6&&goal>=0&&goal<=100)||$('goal11').value===''||$('goal11').validity?.badInput){
 area.textContent='Enter 0.01 to 1,000,000 g and a target from 0 to 100%.';return}
 const e=ex/100,s=st/100,v=[e*s,e*(1-s),1-e],names=['Strip liquor','Left in organic','Raffinate'],colors=['#08665d','#b85223','#536d86'];
 const msg=goal>ex?'The target exceeds the amount extracted. Improve extraction first.':(goal<=ex*s+1e-10?'Target met. ':'Target missed. ')+'At this extraction, the required stripping efficiency is '+fmt(goal/e)+'%.';
 area.innerHTML='<div class="stack11">'+v.map((x,i)=>'<span style="width:'+100*x+'%;background:'+colors[i]+'"></span>').join('')+'</div><div class="grid">'+v.map((x,i)=>'<article style="border-top:4px solid '+colors[i]+'">'+names[i]+'<b>'+fmt(x*mass)+' g</b>'+fmt(100*x)+'% of initial '+el+'</article>').join('')+'</div><aside>'+msg+' This is a calculated liquor balance.</aside>';
}
function recent(){
 const k=$('case11').selectedIndex;
 $('papers11').innerHTML=papers.filter(x=>x.ID.startsWith('R')&&(!k||[0,1,1,1,3,2,2,1,3][+x.ID.slice(1)]===k)).map(x=>'<details><summary>'+esc(x.ID+' · '+x.Study+' · '+x.System)+'</summary><p>'+esc(x.Evidence)+'</p><p>'+esc(x.Interpretation)+'</p><a href="https://doi.org/'+x.DOI+'">'+x.DOI+'</a></details>').join('')
}
function filter(){
 const [el,a,b,p,d]=m[$('precip11').selectedIndex], [i,u,v,w,z]=c[$('cycle11').selectedIndex];
 $('filter11').innerHTML='<p><strong>'+el+' in solution</strong> · '+fmt(100-p)+'% remains after precipitation using the reported mean. Feed assay '+a+' ± '+b+' wt%. Precipitated '+p+' ± '+d+'%.</p><p><strong>Cycles '+(i-4)+'–'+i+' · all elements</strong> · Adsorbed '+u+' ± '+v+' mg/g. Desorbed '+w+' ± '+z+' mg/g. Separate filter experiment.</p>'
}
$('grams11').value='100';$('goal11').value='90';$('precip11').selectedIndex=1;
for(const id of ['metal11','grams11','goal11'])$(id).oninput=path;
$('case11').oninput=recent;$('precip11').oninput=$('cycle11').oninput=filter;
path();recent();filter()
})();
