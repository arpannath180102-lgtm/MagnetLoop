'use strict';
// Yu et al. Fig. 8b. Crop at (1860,3540) on a 4800 px tall raster, p. 8.
const pixels=[[216.5,474],[258.5,414.5],[358.5,317],[669.5,173],[979,105.5]];
const isotherm=(dx=0,dy=0)=>[[0,0],...pixels.map(([x,y])=>[(x+dx-175)*3/835,(682-y-dy)*3/594])];
const knots=isotherm();
const assays=@@U05@@;
const masses={Nd:144.242,Dy:162.5,Pr:140.90766};
function eqY(x,curve=knots){
 for(let i=1;i<curve.length;i++){
  const [l,v]=curve[i-1],[r,w]=curve[i];
  if(x<=r)return v+(w-v)*(x-l)/(r-l);
 }
 return Infinity;
}
function bank(F,R,N,curve=knots){
 if(!(F>0&&R>0&&Number.isInteger(N)&&N>=1&&N<=6)) throw Error('Check extraction conditions.');
 // x0=feed, xN=raffinate. y_i=f(x_i). y_(N+1)=0.
 function step(r){
  let x=r,down=0,st=[];
  for(let i=N;i>=1;i--){
   const y=eqY(x,curve);
   if(!Number.isFinite(y))return null;
   const up=r+R*y;
   st.unshift([i,up,x,down,y,up+R*down-x-R*y]);x=up;down=y;
  }
  return {x,r,y:down,st,pct:100*(1-r/F)};
 }
 let lo=0,hi=F;
 for(let i=0;i<95;i++){
  const mid=(lo+hi)/2,s=step(mid);
  if(!s||s.x>F)hi=mid;else lo=mid;
 }
 const a=step(lo);
 return a&&Math.abs(a.x-F)<1e-7?a:null;
}
function published(Q){
 let feed=0,raff=0,loaded=0,kmol=0,rows=[];
 for(const [el,c,r,y] of assays){
  const f=Q*c/1000,a=Q*r/1000,o=2*Q*y/1000;
  rows.push([el,f,a,o,a+o-f,100*(1-r/c)]);
  if(masses[el]){feed+=f;raff+=a;loaded+=o;kmol+=o/masses[el]}
 }
 return {feed,raff,loaded,rows,kmol,oxide:loaded+kmol*1.5*15.999,minimum:kmol*1.5*133.9985,pct:100*(1-raff/feed)};
}
function study(q,F,R,N,flux,trains){
 if(![q,F,R,N,flux,trains].every(Number.isFinite)||q<.001||q>1000||F<.1||F>4.39||R<.5||R>4||!Number.isInteger(N)||N<1||N>6||flux<.01||flux>100||!Number.isInteger(trains)||trains<1||trains>50)throw Error('Use the ranges beside each input. Stages and trains must be whole numbers.');
 const sol=bank(F,R,N);
 const flow=q*(1+R),org=q*R,working=flow*.25/trains,area=flow/flux/trains,strip=2*org*.5/trains;
 const compare=Array.from({length:6},(_,i)=>bank(F,R,i+1));
 const spread=[];
 for(const dx of [-3,3])for(const dy of [-3,3])spread.push(bank(F,R,N,isotherm(dx,dy))?.r??null);
 return {sol,compare,spread,flow,org,working,area,strip,total:working*N*trains,totalArea:area*N*trains,charge:org*.2*133.9985,ref:published(q)};
}
