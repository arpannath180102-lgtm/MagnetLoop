'use strict';
// All inventories are mmol Nd. Solvent volumes are L. A campaign starts clean.
function campaign12(points,n,loss,carry,price,wash,shift=0){
  let stock=0,strip=0,raff=0,out=0,peak=0;
  const rows=[];
  for(let i=0;i<n;i++){
    const [y,z]=points[i],e=(596-y+shift)/467,s=(596-z+shift)/514;
    const load=stock+0.4*e, product=load*s, remain=load-product;
    const next=i===n-1?0:remain*(1-loss)*carry;
    rows.push([i+1,100*e,100*s,stock,load,product,0.4*(1-e),remain-next,next]);
    stock=next;strip+=product;raff+=0.4*(1-e);out+=remain-next;
    peak=Math.max(load,peak);
  }
  const times=60/n, solvent=(1+(n-1)*loss)*times, delivered=strip*times;
  const cost=solvent*price+(60-times)*wash;
  return {n,rows,solvent,delivered,raff:raff*times,out:out*times,peak,
          yieldPct:100*delivered/24,cost,unit:cost/delivered};
}
if(typeof module!=='undefined' && module.exports) module.exports=campaign12;
