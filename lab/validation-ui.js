;(()=>{
 const rows=@@RUNS19@@;
 function render19(){
  const group=rows.slice(3*$('factor19').selectedIndex,3*$('factor19').selectedIndex+3);
  $('summary19').innerHTML=tab('Route|Eligible|USD/kg oxide equivalent|kg CO₂e/kg oxide equivalent|Oxide equivalent kg/day|Wins / comparable',group.map(r=>{
   const triple=i=>r.slice(i,i+3).map(v=>v.toFixed(1)).join(' / ');
   return [r[1],r[3]+' / '+r[2],triple(4),triple(7),triple(10),r[13]===''?'—':r[14]+' / '+r[13]];
  }));
 }
 $('factor19').onchange=render19;
 render19();
 $('ranges19').innerHTML=tab('Parameter|Low|High',@@RANGES19@@);
 $('acid19').innerHTML=tab('HCl mol/L|°C|g/L|rpm|min|Nd %|Pr %|Dy %|Fe %|B %',@@ACID19@@);
 $('bounds19').innerHTML=tab('Element|Low %|Central %|High %',@@BOUND19@@);
})();
