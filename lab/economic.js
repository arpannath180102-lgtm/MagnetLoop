// USD, m3 of reference feed, kg RE2O3 equivalent, hours and years.
const markets=@@MARKETS@@;
const spec7=[
 ['yield7','Downstream yield (%)',100,0,100],
 ['pay7','Basket value realised (%)',100,0,100],
 ['quote7','Optional buyer quote ($/kg equivalent)',null,0,1e6],
 ['hours7','Operating hours/year',null,1,8760],
 ['feed7','Delivered leachate ($/m³)',null,0,1e7],
 ['sol7','HDES make-up price ($/kg)',null,0,1e6],
 ['loss7','HDES lost per pass (%)',null,0,100],
 ['ox7','Fresh sodium oxalate ($/kg)',null,0,1e6],
 ['fresh7','Fresh sodium oxalate (kg/m³ feed)',null,0,1e6],
 ['elec7','Electricity (kWh/m³ feed)',null,0,1e7],
 ['heat7','Heat and fuel ($/m³ feed)',null,0,1e7],
 ['waste7','Water and waste treatment ($/m³)',null,0,1e7],
 ['misc7','Other variable costs ($/m³)',null,0,1e7],
 ['fixed7','Labour, maintenance, overhead ($/year)',null,0,1e12],
 ['cap7','Installed investment ($)',null,0,1e12],
 ['rate7','Real discount rate (%)',null,0,100],
 ['life7','Service life (whole years)',null,1,100]
];
function annualFactor(rate,n){
 const i=rate/100;
 return i===0?1/n:i/(-Math.expm1(-n*Math.log1p(i)))
}
function economics(q,market,dy,rho,u){
 if(!(q>=.001&&q<=1000&&Number.isFinite(q)))throw Error('Feed flow must be 0.001 to 1,000 m³/h.');
 for(const [id,label,initial,min,max] of spec7){
  const v=u[id];
  if(v===null&&initial===null)continue;
  if(!Number.isFinite(v)||v<min||v>max||(id==='life7'&&!Number.isInteger(v)))throw Error(label+' must be between '+min+' and '+max+'.');
 }
 const ref=published(1),parts=ref.rows.filter(r=>masses[r[0]]).map(([el,f,r,m])=>{
  const oxide=m*(1+23.9985/masses[el]),price=market[el],value=oxide*price;
  return [el,m,oxide,price,value,el==='Dy'&&!dy?0:value]
 });
 const basket=parts.reduce((s,r)=>s+r[5],0),base=parts.reduce((s,r)=>s+r[4],0),qty=ref.oxide*u.yield7/100;
 const price=u.quote7??(basket/ref.oxide*u.pay7/100),budget=price*qty;
 const volume=u.hours7===null?null:q*u.hours7;
 const crf=u.rate7===null||u.life7===null?null:annualFactor(u.rate7,u.life7);
 const mult=(a,b)=>a===null||b===null?null:a*b;
 const loss=mult(u.loss7,2*rho/100);
 const items=[
 ['Leachate',u.feed7],['Solvent make-up',mult(u.sol7,loss)],['Fresh oxalate',mult(u.ox7,u.fresh7)],
 ['Electricity',mult(u.elec7,market.power)],['Heat and fuel',u.heat7],['Water and waste',u.waste7],['Other variable',u.misc7],
 ['Fixed operations',volume===null||u.fixed7===null?null:u.fixed7/volume],
 ['Annualised capital',crf===null||volume===null||u.cap7===null?null:crf*u.cap7/volume]];
 const known=items.filter(r=>r[1]!==null).reduce((s,r)=>s+r[1],0),left=budget-known;
 const complete=items.every(r=>r[1]!==null);
 const unitCost=complete&&qty>0?known/qty:null;
 const cash=complete?(budget-items.slice(0,-1).reduce((s,r)=>s+r[1],0))*volume:null;
 const npv=complete?cash/crf-u.cap7:null;
 const maxCap=items.slice(0,-1).every(r=>r[1]!==null)&&crf!==null?(budget-items.slice(0,-1).reduce((s,r)=>s+r[1],0))*volume/crf:null;
 return {parts,basket,base,qty,price,budget,volume,crf,loss,items,known,left,complete,unitCost,cash,npv,maxCap};
}
