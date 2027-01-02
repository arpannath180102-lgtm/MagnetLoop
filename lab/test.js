const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('../docs/index.html','utf8'), elements={};
for(const hit of html.matchAll(/id="(\w+)"/g))elements[hit[1]]={selectedIndex:0,value:'',style:{}};
for(const [id,v] of Object.entries({pq:1,pf:4.39,pratio:2,pn:3,pflux:4,ptr:1}))elements[id].value=v;
elements.ceilingML.value='0.03';
elements.frac.value='0.50';elements.ambient.value='25';
elements.ratio.selectedIndex=1;elements.target.value='95';elements.mass.value='1000';elements.limit.value='0.03';
const box={document:{getElementById:id=>elements[id]}};
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],box);
assert.match(elements.decision.textContent,/16.04%/);
assert.match(elements.inventory.innerHTML,/50.6 \/ 2.6/);
assert.equal(elements.count.textContent,'41 records');
elements.rule.selectedIndex=1;box.render();assert.match(elements.decision.textContent,/11.41%/);
for(let i=0;i<4;i++){
 elements.group.selectedIndex=i;elements.group.onchange();
 assert.match(elements.chart.innerHTML,/polyline/);
 assert(!elements.chart.innerHTML.includes('NaN'));
 for(let safe of [0,1])for(let k=0;k<101;k++){
 let a=box.select(i,k/100,safe);
 assert.equal(a[0][8]?a[0][4]:-1,Math.max(-1,...a.filter(x=>x[5]+safe*x[6]<=k/100+1e-12).map(x=>x[4])));
 }}
elements.query.value='ESI';box.search();assert.match(elements.library.innerHTML,/Table S1/);
console.log('Passed all 808 threshold checks and simulated interface checks.');
assert.match(elements.pick.textContent,/6 h/);
assert.match(elements.phaseResult.innerHTML,/88.2/);
elements.source.selectedIndex=1;elements.source.onchange();assert.match(elements.pick.textContent,/5 h/);
elements.target.value=98;box.kinetics();assert.match(elements.pick.textContent,/No sampled/);
for(let i=0;i<6;i++)for(let j=0;j<2;j++){
 elements.ratio.selectedIndex=i;elements.fusion.selectedIndex=j;box.phase();
 assert(!/NaN|Infinity/.test(elements.phaseplot.innerHTML));
 assert.match(elements.phaseResult.innerHTML,j?/260.30/:/260.02/)
}
console.log('Both kinetic series and all 12 phase settings passed.')
assert.match(elements.cards.innerHTML,/279.62/);
assert.match(elements.scores.innerHTML,/7.50/);
for(let i=0;i<3;i++)for(let j=0;j<4;j++){
 elements.pair.selectedIndex=i;elements.choice.selectedIndex=j;
 for(const x of [0,.3,.45,.5,.68,1]){
 elements.frac.value=String(x);box.changeMix();
 assert(!/NaN|Infinity|undefined/.test(elements.binPlot.innerHTML+elements.cards.innerHTML))
 }
}
vm.runInNewContext('for(let b of bin)for(let m of b.models)b.data.forEach(([x,t],i)=>{if(Math.abs(liquid(b,m,x)-m.fit[i])>1e-7)throw Error("temperature mismatch")})',box);
console.log('All 84 Python/JS predictions and 72 display cases agree with checks.');
assert.match(elements.maeChart.innerHTML,/1.44/);
assert.match(elements.feML.innerHTML,/Tuned ridge<\/td><td>6<\/td><td>5<\/td><td>4/);
let tests=0;
for(const metal of [0,1])for(const scope of [0,1])for(let pair=0;pair<6;pair++)for(let model=0;model<(scope?3:5);model++){
 elements.elementML.selectedIndex=metal;elements.scopeML.selectedIndex=scope;elements.caseML.selectedIndex=pair;elements.methodML.selectedIndex=model;
 box.updateBenchmark();
 assert.equal(elements.exampleML.innerHTML.match(/<tr>/g).length,scope?4:3);
 for(const id of ['metricsML','exampleML','bootML','detailsML'])assert(!/NaN|undefined|Infinity/.test(elements[id].innerHTML||elements[id].textContent));
 tests++;
}
elements.ceilingML.value='';box.feGuard();assert.match(elements.feML.textContent,/Choose/);
console.log('Passed '+tests+' ML display combinations and iron rule checks.');
let ref6=box.study(1,4.39,2,3,4,1);
assert.ok(Math.abs(ref6.ref.loaded-4.358)<1e-9);
assert.ok(Math.abs(ref6.sol.r-.005593815801345882)<1e-10);
assert.equal(ref6.total,2.25);assert.equal(ref6.strip,2);
assert.equal(ref6.totalArea,2.25);assert.equal(ref6.charge,53.5994);
assert(!box.bank(4.39,.5,1));
assert.match(elements.palert.textContent,/5.59 mg/);
elements.pn.value='1.5';box.processView();assert(elements.csv6.disabled);
elements.preset6.onclick();assert(!elements.csv6.disabled);
let valid6=0,rejected6=0;
for(let F of [.1,.4,1,2,3,4.39])for(let R of [.5,1,1.5,2,2.5,3,4]){
 let last=F;
 for(let n=1;n<=6;n++){
  const result=box.study(10,F,R,n,3,5);
  assert(Math.abs(result.total-10*(1+R)*n/4)<1e-9);
  assert(Math.abs(result.totalArea-10*(1+R)*n/3)<1e-9);
  let z=result.sol;
  if(!z){rejected6++;continue}
  valid6++;assert(z.r<=last+1e-8);last=z.r;
  assert(Math.abs(F-z.r-R*z.y)<1e-7);
  assert(z.st.every(r=>Math.abs(r[5])<1e-7&&r[1]>r[2]&&r[4]>r[3]));
 }
}
console.log({valid6,rejected6});
assert.match(elements.cards7.innerHTML,/595.36/);
assert.match(elements.decision7.innerHTML,/9 categories incomplete/);
elements.dy7.selectedIndex=1;box.teaView();
assert.match(elements.cards7.innerHTML,/271.69/);
elements.quote7.value='10';box.teaView();assert.match(elements.cards7.innerHTML,/50.64/);
elements.q7.value='2';elements.q7.oninput();assert.equal(elements.pq.value,'2');
elements.life7.value='3.5';box.teaView();assert(elements.download7.disabled);
elements.reset7.onclick();assert(!elements.download7.disabled);
assert.match(elements.cards7.innerHTML,/595.36/);
console.log('Economic screen, quote, linkage, validation and reset checks passed.');
const inventory8=fs.readFileSync('climate_inventory.csv','utf8').split(/\r?\n/).map(x=>x.split(','));
const ref8=name=>Number(inventory8.find(r=>r[2]===name)[3]).toFixed(4);
assert(elements.cards8.innerHTML.includes(ref8('Carbon intensity')));
assert(elements.grid8.innerHTML.includes(ref8('India FY24-25 electricity parity')));
assert.match(elements.result8.textContent,/7 of 7/);
elements.y8.value='0';elements.y8.oninput();assert(elements.download8.disabled);
elements.y8.value='50';elements.y8.oninput();assert(elements.cards8.innerHTML.includes(ref8('Carbon intensity')));
elements.loss7.value='0.1';elements.sync8.onclick();assert.match(elements.rows8.innerHTML,/1.7000/);
for(let i=0;i<7;i++)elements['act8'+i].value='0';
elements.direct8.value='0';elements.direct8.oninput();assert.match(elements.result8.textContent,/0.0000 kg.*0 of 7/);
elements.act80.value='10';elements.ef80.value='0.5';elements.act80.oninput();assert.match(elements.result8.textContent,/0.9874/);
elements.act82.value='101';elements.act82.oninput();assert(elements.download8.disabled);
elements.reset8.onclick();assert(!elements.download8.disabled);
console.log('Impact cross-check, missing values, overrides, yield, intensity, loss, transfer and reset passed');
// Exercise the real export handler in a simulated DOM.
let csv9='',clicked9=false;
box.Blob=class{constructor(parts){csv9=parts.join('').replace(/^\uFEFF/,'')}};
box.URL={createObjectURL:()=> 'blob:test',revokeObjectURL:()=>{}};
box.setTimeout=f=>f();box.document.createElement=()=>({click(){clicked9=true}});
const run9=(id,n)=>{elements[id].selectedIndex=n;elements[id].oninput()};
const audit9=fs.readFileSync('pareto_audit.csv','utf8').trim().split(/\r?\n/).slice(1).map(x=>x.split(','));
let count9=0;
for(let g=0;g<4;g++){
 run9('series9',g);
 for(let r=0;r<3;r++)for(let t=0;t<2;t++){
  run9('risk9',r);run9('temp9',t);assert(!elements.download9.disabled);
  elements.download9.onclick();assert(clicked9);
  const got=csv9.split(/\r?\n/).slice(1).map(x=>x.split(','));
  const expected=audit9.filter(x=>+x[0]===g+1&&x[8]===['printed','rounding','envelope'][r]&&+x[9]===t);
  assert.equal(got.length,expected.length);
  got.forEach((x,i)=>{
   const a=expected[i];assert.deepEqual([+x[9],+x[10],x[19],x[20]],[+a[11],+a[12],a[13],a[14]]);count9++
  });
 }
}
assert.equal(count9,162);assert.match(elements.finding9.textContent,/1.125%/);
run9('series9',0);elements.reset9.onclick();assert.match(elements.finding9.textContent,/16.04%/);
run9('risk9',1);assert.match(elements.finding9.textContent,/11.405%/);
elements.min9.value='99';elements.min9.oninput();assert.match(elements.finding9.textContent,/No reported/);
elements.reset9.onclick();run9('extras9',4);assert.match(elements.finding9.textContent,/paused/);
for(let i=0;i<18;i++)for(let k=0;k<3;k++)elements['p9_0_'+i+'_'+k].value=i===12?'0':'1';
elements.p9_0_12_0.oninput();elements.download9.onclick();
assert.equal(csv9.split('\n')[13].split(',')[19],'frontier');
elements.cap9.value='-1';elements.cap9.oninput();assert(elements.download9.disabled);
console.log('162 Pareto rows agree, including dominators. CSV, missing inputs, trade-offs and stress tests passed.');
assert.match(elements.flow11.innerHTML,/81.0657 g/);
elements.metal11.selectedIndex=1;elements.metal11.oninput();
assert.match(elements.flow11.innerHTML,/95.3002 g/);
elements.grams11.value='200';elements.grams11.oninput();
assert.match(elements.flow11.innerHTML,/190.6005 g/);
elements.goal11.value='100';elements.goal11.oninput();
assert.match(elements.flow11.innerHTML,/exceeds/);
elements.grams11.value='';elements.grams11.oninput();
assert.match(elements.flow11.textContent,/Enter/);
elements.cycle11.selectedIndex=9;elements.cycle11.oninput();
assert.match(elements.filter11.innerHTML,/1.697/);
assert.match(elements.filter11.innerHTML,/96.5%/);
[8,4,2,2].forEach((v,i)=>{elements.case11.selectedIndex=i;elements.case11.oninput();assert.equal(elements.papers11.innerHTML.split('<details>').length-1,v)});
elements.query.value='R05';box.search();assert.match(elements.library.innerHTML,/Pr repeatability/);
console.log('Guide mass balance, cycle data, evidence search and comparison filters passed.');
assert.match(elements.result12.innerHTML,/Lowest eligible partial cost<b>Every 5 batches/);
assert.match(elements.trace12.innerHTML,/19.003 mmol/);
elements.carry12.value='100';elements.carry12.oninput();
assert.match(elements.result12.innerHTML,/Lowest eligible partial cost<b>Every 6 batches/);
elements.floor12.value='100';elements.floor12.oninput();
assert.match(elements.result12.innerHTML,/No feasible schedule/);
elements.price12.value='';elements.price12.oninput();
assert.equal(elements.export12.disabled,true);
elements.reset12.onclick();
assert.equal(elements.export12.disabled,false);
assert.match(elements.result12.innerHTML,/80.89/);
console.log('Solvent replacement selection, infeasibility, missing costs and reset passed.');
assert.match(elements.trace12.innerHTML,/7.01% at central readings, 10.00% at lower readings and 3.94% at upper readings/);
elements.interval12.selectedIndex=0;elements.interval12.oninput();
assert.match(elements.trace12.innerHTML,/0% at central readings/);
elements.floor12.value='100';elements.floor12.oninput();
assert.match(elements.trace12.innerHTML,/unattainable at central readings/);
console.log('Residual Nd threshold checks passed.');
assert.match(elements.out13.innerHTML,/4, 5 uses/);
assert.match(elements.out13.innerHTML,/92.505/);
elements.save13.onclick();
assert.equal(csv9.trim().split('\n').length,7);
assert.equal(new Set(csv9.trim().split('\n').map(line=>line.split(',').length)).size,1);
elements.min13.value='100';elements.min13.oninput();assert(elements.save13.disabled);
elements.go13.onclick();assert.match(elements.out13.innerHTML,/No schedule/);
elements.low130.value='5';elements.go13.onclick();assert(elements.save13.disabled);
elements.reset13.onclick();
for(let i=0;i<7;i++)elements['high13'+i].value=elements['low13'+i].value;
elements.go13.onclick();assert.equal(elements.effects13.innerHTML.split('—').length,29);
console.log('Uncertainty panel, fixed inputs, reset, CSV shape and infeasible decisions passed.');
for(const [i,temp] of ['256.33','269.72','285.17','285.73'].entries()){
 elements.local14.selectedIndex=i;elements.local14.oninput();
 assert(elements.cards14.innerHTML.includes(temp));
 assert(!/NaN|Infinity/.test(elements.plot14.innerHTML));
 elements.csv14.onclick();assert.equal(csv9.trim().split('\n').length,i<2?10:11);
 if(i===1)assert.match(elements.flag14.textContent,/above the coldest/);
}
assert.equal(elements.screen14.innerHTML.split('Within limits').length,2);
elements.margin14.value='';elements.margin14.oninput();assert.match(elements.screen14.innerHTML,/Enter/);
elements.reset14.onclick();elements.margin14.value='9.35';elements.margin14.oninput();
assert.match(elements.screen14.innerHTML,/Within limits · separation warning/);
console.log('Four local composition plots, prediction exports and solvent screen passed.');
assert.match(elements.design15.innerHTML,/4.167/);
assert.match(elements.design15.innerHTML,/6 h/);
elements.save15.onclick();assert.equal(csv9.trim().split('\n').length,6);
elements.hours15.value='6';elements.hours15.oninput();assert.match(elements.design15.innerHTML,/No sampled/);
elements.restore15.onclick();elements.feed15.selectedIndex=1;elements.feed15.oninput();
assert.match(elements.design15.innerHTML,/5 h/);
assert.match(elements.design15.innerHTML,/3.125/);
elements.fe15.value='0';elements.fe15.oninput();assert.match(elements.design15.innerHTML,/No sampled/);
elements.load15.value='';elements.load15.oninput();assert(elements.save15.disabled);
elements.restore15.onclick();assert(!elements.save15.disabled);
assert.match(elements.arr15.innerHTML,/28.02/);
console.log('Batch controls, time window, iron feasibility and CSV passed.');
assert.match(elements.output16.innerHTML,/175.108/);
assert.match(elements.ledgers16.innerHTML,/1639.440/);
elements.node162.onclick();assert.match(elements.detail16.innerHTML,/choline chloride/);
elements.route16.selectedIndex=1;elements.route16.oninput();
assert.match(elements.output16.innerHTML,/163.938/);
assert.match(elements.ledgers16.innerHTML,/Individual contacts/);
elements.export16.onclick();assert.match(csv9,/Organic make-up/);
elements.p16ne.value='1.5';elements.p16ne.oninput();assert(elements.export16.disabled);
elements.reset16.onclick();elements.p16hours.value='4';elements.p16hours.oninput();
assert.match(elements.output16.innerHTML,/No complete/);
elements.p16feed.value='';elements.p16feed.oninput();assert(elements.export16.disabled);
elements.reset16.onclick();assert(!elements.export16.disabled);
console.log('Plant flowsheet, contact routing, inputs, infeasible scheduling and stream export passed.');
assert.match(elements.summary17.innerHTML,/92.22%/);
assert.match(elements.summary17.innerHTML,/98.58%/);
assert.match(elements.summary17.innerHTML,/53.51/);
elements.export17.onclick();assert.match(csv9,/Discounted USD/);
elements.p16regen.value='100';elements.p16regen.oninput();assert(!elements.summary17.innerHTML.includes('53.51'));
elements.reset16.onclick();assert.match(elements.summary17.innerHTML,/53.51/);
elements.p16feed.value='';elements.p16feed.oninput();assert(elements.export17.disabled);
elements.reset16.onclick();elements.f17limit.value='0';elements.f17limit.oninput();
assert.match(elements.summary17.innerHTML,/No eligible/);
elements.f17life.value='3.5';elements.f17life.oninput();assert(elements.export17.disabled);
elements.reset17.onclick();elements.f17blend.value='';elements.f17blend.oninput();assert(elements.export17.disabled);
elements.reset17.onclick();elements.mode17.selectedIndex=2;elements.mode17.oninput();
assert.match(elements.ledger17.innerHTML,/Acid conditioning/);
console.log('Plant economics linkage, screening, reset, missing inputs and export passed.');
elements.reset16.onclick();elements.reset17.onclick();elements.reset18.onclick();
assert.match(elements.summary18.innerHTML,/72.94/);
assert.match(elements.summary18.innerHTML,/Unattainable/);
assert.match(elements.front18.innerHTML,/Frontier · Acid scenario 4 h/);
elements.ch18.selectedIndex=1;elements.ch18.oninput();
assert.match(elements.summary18.innerHTML,/99.47%/);
elements.grid18.selectedIndex=1;elements.grid18.oninput();
assert.match(elements.summary18.innerHTML,/65.52/);
elements.export18.onclick();assert.match(csv9,/Ch-OH/);
elements.grid18.selectedIndex=2;elements.grid18.oninput();assert(elements.export18.disabled);
elements.customGrid18.value='0';elements.customGrid18.oninput();assert(!elements.export18.disabled);
elements.e18reuse.value='101';elements.e18reuse.oninput();assert(elements.export18.disabled);
elements.reset18.onclick();elements.f17limit.value='0';elements.f17limit.oninput();
assert.match(elements.front18.innerHTML,/No eligible case/);
elements.reset17.onclick();elements.p16keep.value='0';elements.p16keep.oninput();
assert.match(elements.summary18.innerHTML,/No Nd product/);
elements.reset16.onclick();assert.match(elements.summary18.innerHTML,/72.94/);
console.log('Footprint factors, zero values, input linkage, exclusions and export passed.');
assert.match(elements.summary19.innerHTML,/16 \/ 802/);
elements.factor19.selectedIndex=1;
elements.factor19.onchange();
assert.match(elements.summary19.innerHTML,/31 \/ 802/);
assert.match(elements.acid19.innerHTML,/94.5/);
assert.match(elements.bounds19.innerHTML,/96.5/);
