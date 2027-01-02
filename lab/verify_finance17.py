"""Rebuild level cash flows using discrete discounted sums. Check scale and thresholds."""
import csv,json,subprocess
from math import isclose
from itertools import product

def records(name):
    with open(name+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
def base(name):
    return {r['key']:float(r['default']) for r in records(name+'_inputs')}
def check(x,y):
    assert isclose(x,y,abs_tol=1e-5,rel_tol=1e-8),(x,y)

p=base('plant');c=base('finance')
point=[6,95.4,1]
cases=[(p,c)]
for regen,price,rate,life in product([0,95,100],[0,60,100],[0,10],[1,15]):
    cases.append(({**p,'regen':regen},{**c,'price':price,'rate':rate,'life':life}))
for key in ['limit','budget','blend','other','ceiling']:
    cases.append((p,{**c,key:1 if key=='ceiling' else 0}))
cases.extend([({**p,'hours':2},c),({**p,'pNd':0},c),({**p,'keep':0},c),({**p,'filter':0},c)])
js="""const {screen17}=require('./finance17.js'),plant=require('./plant16.js');
const [cases,point]=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(cases.map(([p,c])=>{
let s=screen17(plant,p,point,c);
return {...s,grid:s.grid.map(({cap,costs,...rest})=>rest)}
})))"""
runs=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps([cases,point]).encode()))
checks=0
for (plant,e),s in zip(cases,runs,strict=True):
    n=int(e['life'])
    def annuity(rate):
        return sum((1+rate/100)**(-i) for i in range(1,n+1))
    pv=annuity(e['rate'])
    assert len(s['grid'])==18
    for a in s['cases']+s['grid']:
        if 'npv' not in a:
            assert not a['eligible'] and a['reason'] in ('No batch fits','No Nd product')
            continue
        checks+=1
        if 'cap' in a:
            check(sum(row[-1] for row in a['cap'])*(1+e['other']/100)+a['inventory'],a['initial'])
            check(sum(row[1] for row in a['costs']),a['opex'])
        feed=a.get('feed',plant['feed'])
        nd=e['acidNd'] if a['mode']==2 else point[1]
        y=feed*.195*plant['keep']/100*nd/100*plant['filter']/100*plant['pNd']/100*plant['collect']/100
        if a['mode']==1:
            for coeff,ratio,num in [('dNd','org','ne'),('sNd','strip','ns')]:
                y*=1-(1+plant[coeff]*plant[ratio]/plant[num])**(-plant[num])
        check(a['output'],y*(1+23.9985/144.242)*e['days'])
        cash=e['price']*a['output']-a['opex']
        check(cash*pv-a['initial'],a['npv'])
        check((a['opex']*pv+a['initial'])/(pv*a['output']),a['msp'])
        if a['irr'] is not None:
            check(annuity(a['irr'])*cash,a['initial'])
        else:assert cash<=0 or a['initial']==0
        if cash>0 and cash*n>=a['initial']:check(a['payback'],a['initial']/cash)
        else:assert a['payback'] is None
        assert a['eligible']==(a['iron']<=e['limit'] and a['initial']<=e['budget'] and feed<=e['ceiling'])
    viable=[a['npv'] for a in s['grid'] if a['eligible'] and a['npv']>0]
    if viable:check(s['best']['npv'],max(viable))
    else:assert s['best'] is None
    for mode,bounds in enumerate(s['thresholds']):
        a=s['cases'][mode]
        if not a['eligible']:
            assert bounds==[a['reason']]*2
            continue
        annual=plant['feed']*plant['keep']/100*(1+plant['gain']/100)*plant['ratio']*plant['filter']/100*e['days']
        savings=annual*(e['blend']+e['waste']+plant['cp']*45/1000*100/plant['eff']*e['heat'])
        for i,v in enumerate(bounds):
            if i and not s['cases'][2]['eligible']:
                assert v=='Acid ineligible'
                continue
            price=s['cases'][2]['msp'] if i else e['price']
            gap=(a['msp']-price)*a['output']
            if v=='Unattainable':assert gap>savings*(1-plant['regen']/100)-1e-6
            elif v==0:assert gap+savings*plant['regen']/100<=1e-6
            else:check(gap,savings*(v-plant['regen'])/100)

example=runs[0]
with open('finance_grid.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow('route feed_kg_day annual_kg_equiv Fe_g_kg initial_USD annual_opex annual_sales NPV_USD MSP_USD_kg IRR_pct payback_years eligible'.split())
    for a in example['grid']:
        w.writerow([['DES','DES-SX','Acid'][a['mode']],*[round(a[k],6) if a[k] is not None else '' for k in 'feed output iron initial opex sales npv msp irr payback'.split()],a['eligible']])
print('Plant economics passed',len(cases),'scenario sets and',checks,'discounted cases plus capacity and solvent-return decisions.')
