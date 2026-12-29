"""Compare JS with independently computed Python histories and fixture-only cash flows."""
import csv, json, subprocess, math
from pathlib import Path
from data import save,balance
markets=[{k:float(v) for k,v in row.items()} for row in csv.DictReader(Path('markets.csv').read_text().splitlines())]
js=Path('process.js').read_text().replace('@@U05@@',json.dumps([row[2:]for row in balance]))+Path('economic.js').read_text().replace('@@MARKETS@@',json.dumps(markets))
js+="""
const empty=Object.fromEntries(spec7.map(([k,l,v])=>[k,v]));
let result=[];
for (let market of markets)for(let dy of [true,false])for(let rate of [0,8,15])for(let life of [1,10,25]){
 const u={...empty,rate7:rate,life7:life,cap7:1500000,hours7:7500,feed7:40,elec7:35,heat7:5,waste7:3,misc7:4,fixed7:180000,sol7:9,loss7:.1,ox7:1.5,fresh7:10,yield7:85,pay7:65};
 const c=economics(2,market,dy,850,u);
 for(let key of Object.keys(u))if(!['quote7','yield7','pay7'].includes(key)){
    const z=economics(2,market,dy,850,{...u,[key]:null});
    if(z.complete||z.unitCost!==null||z.npv!==null)throw Error(key)
 }
 result.push([market,dy,rate,life,c]);
}
console.log(JSON.stringify(result))
"""
data=json.loads(subprocess.check_output(['node','-e',js]))
def check(a,b):assert math.isclose(a,b,rel_tol=1e-10,abs_tol=1e-8),(a,b)
equiv={s:m*(1+1.5*15.999/w)for s,m,w in [('Nd',2.422,144.242),('Pr',.756,140.90766),('Dy',1.18,162.5)]}
history=[]
for m in markets:
    v={s:m[s]*w for s,w in equiv.items()}
    full=sum(v.values())
    history.append([int(m['year']),m['Nd'],m['Pr'],m['Dy'],m['power'],v['Nd'],v['Pr'],v['Dy'],full,full-v['Dy'],100*v['Dy']/full,full/sum(equiv.values()),full/53.5994])
save('oxide_benchmarks','year Nd_USD_kg Pr_USD_kg Dy_USD_kg industrial_USD_kWh Nd_USD_m3 Pr_USD_m3 Dy_USD_m3 gross_USD_m3 without_Dy_USD_m3 Dy_share_pct gross_USD_kg_equiv sole_cost_oxalate_limit_USD_kg_gross_replacement',history)
for m,dy,r,n,c in data:
    gross=sum(m[s]*w for s,w in equiv.items()if dy or s!='Dy')
    budget=gross*.85*.65
    operating=40+35*m['power']+5+3+4+180000/15000+1.7*9+15
    annuity=sum((1+r/100)**(-t) for t in range(1,n+1))
    check(c['budget'],budget)
    check(c['unitCost'],(operating+1500000/annuity/15000)/(.85*sum(equiv.values())))
    check(c['npv'],(budget-operating)*15000*annuity-1500000)
    check(c['left']*15000*annuity,c['npv'])
assert len(data)==90
print('Passed 90 financial fixtures and 1260 missing-cost checks. Test inputs are arbitrary and used only for arithmetic checks.')
