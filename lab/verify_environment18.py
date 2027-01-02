"""Independent inventory, marginal intensity, grid substitution and dominance checks."""
import csv,json,subprocess
from itertools import product
from math import isclose

def records(name):
    with open(name+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
def base(name):
    return {r['key']:float(r['default']) for r in records(name+'_inputs')}
def check(x,y):
    assert isclose(x,y,abs_tol=1e-7,rel_tol=1e-9),(x,y)

plant=base('plant');finance=base('finance');env=base('environment')
points=[[float(r[k]) for k in ('h','Nd_pct','Fe_pct')] for r in records('time_series') if r['study']=='U03']
assert len(points)==5
cases=[]
for ch,g,regen,reuse in product([3.6,2.18],[.710,767.2*.45359237/1000,0],[0,95,100],[0,50,100]):
    cases.append(({**plant,'regen':regen},finance,{**env,'ch':ch,'grid':g,'reuse':reuse}))
for key in ['keep','filter','collect','hours']:
    cases.append(({**plant,key:1 if key=='hours' else 0},finance,{**env,'ch':3.6,'grid':.71}))
for key in ['budget','limit','price']:
    cases.append((plant,{**finance,key:0},{**env,'ch':2.18,'grid':.71}))
js="""const calc=require('./environment18.js'),plant=require('./plant16.js'),finance=require('./finance17.js').economics17;
const [cases,pts]=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(cases.map(([p,c,e])=>calc(plant,finance,p,pts,2,c,e))))"""
runs=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps([cases,points]).encode()))
results=[];impact=[];count=0
for (p,c,e),s in zip(cases,runs,strict=True):
    assert len(s['grid'])==11
    ref=p==plant and c==finance and e['reuse']==50 and e['grid']==.71
    for r in s['grid']:
        if not r['eligible']:
            assert not r['front']
        else:
            better=[b for b in s['grid'] if b['eligible'] and b['msp']<=r['msp'] and b['gwp']<=r['gwp']]
            assert r['front']==all((b['msp'],b['gwp'])==(r['msp'],r['gwp']) for b in better)
        if 'rows' not in r:continue
        count+=1
        mode=r['mode'];a={x[0]:x[2] for x in r['rows']}
        check(r['daily'],sum(q*f for _,_,q,f,_,_ in r['rows']))
        check(r['gwp'],sum(v[-1] for v in r['rows']))
        check(r['annual'],r['gwp']*r['product']*c['days']/1000)
        check(a['Wash discharge']*1000+r['consumed']+r['gross']*e['reuse']/100,r['gross'])
        check(a['Wash supply']*1000,r['fresh'])
        roast=p['feed']*p['keep']/100*(1+p['gain']/100)
        batches=int(p['hours']//(r['h']+p['turn']))
        start=1/(c['days']*c['life']*batches)
        check(a['Prepared acid'],roast*c['acidRatio'] if mode==2 else 0)
        check(a['Choline chloride']+a['Malonic acid'],0 if mode==2 else
              roast*p['ratio']*(1-p['regen']*p['filter']/10000+start))
        check(a['Choline chloride']*104.06,a['Malonic acid']*139.62)
        check(a['Organic'],roast*p['ratio']*p['filter']/100*p['org']*(1-p['orgBack']/100+start) if mode==1 else 0)
        check(a['Calciner carbon'],a['Oxalic acid']*2*44.009/90.034)
        if ref:
            results.append([e['ch'],mode,r['h'],r['product'],r['msp'],r['gwp'],r['fresh'],r['consumed'],r['eligible'],r['front']])
    for j,r in enumerate(s['selected']):
        if 'rows' not in r:continue
        if ref:
            for row in r['rows']:impact.append([e['ch'],j,*row])
        for i,g in enumerate([.71,767.2*.45359237/1000,e['grid']]):
            check(s['grids'][i][j],sum(x[2]*(g if x[0]=='Electricity' else x[3]) for x in r['rows'])/r['product'])
    for j,values in enumerate(s['thresholds']):
        a=s['selected'][j];b=s['selected'][2]
        if not a['eligible'] or not b['eligible']:
            assert values is None
            continue
        # One extra kg returned avoids blend, preparation heat and liquid treatment.
        blend=(139.62*e['ch']+104.06*e['ma'])/243.68
        energy=p['cp']*45/1000*100/p['eff']
        clarified=p['feed']*p['keep']/100*(1+p['gain']/100)*p['ratio']*p['filter']/100
        kg=clarified/a['product']
        climate=kg*(blend+energy*e['fuel']+e['liquid'])
        cost=kg*(c['blend']+energy*c['heat']+c['waste'])
        for v,gap,slope in zip(values[:3],[a['gwp']-b['gwp'],a['msp']-b['msp'],a['msp']-c['price']],[climate,cost,cost]):
            required=p['regen']+100*gap/slope
            if required>100:assert v is None
            else:check(v,max(0,required))
        assert values[3]==(None if None in values[:3] else max(values[:3]))

def export(name,cols,data):
    with open(name+'.csv','w',newline='',encoding='utf8') as f:
        w=csv.writer(f);w.writerow(cols.split())
        for row in data:
            row[1]=['Direct','DES-SX','Acid'][row[1]]
            w.writerow([round(x,9) if isinstance(x,float) else x for x in row])
assert len(results)==22 and len(impact)==96
export('environment_frontier','ChCl_factor route hours kg_equiv_day MSP_USD_kg kgCO2e_kg wash_fresh_L_day wash_consumed_L_day eligible frontier',results)
export('environment_ledger','ChCl_factor route item unit daily_quantity factor kgCO2e_day kgCO2e_kg',impact)
print('Environmental checks passed for',len(cases),'scenario sets and',count,'inventory cases, grid substitutions and marginal return thresholds.')
