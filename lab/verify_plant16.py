"""Cross-check staged transfer against closed forms and reconcile external streams."""
import csv,json,subprocess
from math import isclose
from itertools import product

def read(path):
    with open(path+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

p={r['key']:float(r['default']) for r in read('plant_inputs')}
points=[[float(r[k]) for k in ('h','Nd_pct','Fe_pct')] for r in read('time_series') if r['study']=='U03']
assert len(points)==5
cases=[]
for sx,pt,stages,recovery in product([False,True],points,[1,3,10],[0,50,100]):
    cases.append([{**p,'ne':stages,'ns':11-stages,'regen':recovery,'orgBack':recovery},pt,sx])
for sx in (False,True):
    for key in ['filter','keep','collect','pFe','pNd','dNd','dFe','sNd','sFe','gain','turn']:
        cases.append([{**p,key:0},points[2],sx])
    cases.extend([ [p,points[2],sx],[{**p,'hours':1},points[2],sx],
                   [{**p,'filter':100,'regen':100,'orgBack':100,'collect':100},points[2],sx] ])
js="""const f=require('./plant16.js'),cases=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(cases.map(x=>f(...x))))"""
runs=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(cases).encode()))

def check(a,b):
    assert isclose(a,b,abs_tol=1e-8,rel_tol=1e-11),(a,b)

export=[]
for (c,(t,nd,fe),sx),r in zip(cases,runs,strict=True):
    for key in ('incoming','outgoing'):
        assert all(v>=-1e-8 for _,v in r[key])
    check(sum(v for _,v in r['incoming']),sum(v for _,v in r['outgoing']))
    check(r['make']+r['returned'],r['des'])
    check(r['make'],r['roast']*c['ratio']*(1-c['filter']*c['regen']/10000))
    check(r['supply']*c['eff']/100,sum(v for _,v in r['duties']))
    check(r['power'],c['electric']*c['feed'])
    assert len(r['contacts'])==(2*(c['ne']+c['ns']) if sx else 0)
    for _,_,_,start,move,left in r['contacts']:check(start,move+left)
    for m,grade,rate,aw in zip(r['metals'],[.195,.532],[nd,fe],[144.242,55.845]):
        k=m['name']
        base=c['feed']*grade*c['keep']/100*rate/100*c['filter']/100
        if sx:
            base*=1-(1+c['org']*c['d'+k]/c['ne'])**(-c['ne'])
            base*=1-(1+c['strip']*c['s'+k]/c['ns'])**(-c['ns'])
        check(m['rich'],base)
        check(m['product'],base*c['p'+k]*c['collect']/10000)
        check(m['product']+sum(m['losses']),grade*c['feed'])
        check(m['oxide'],m['product']*(2*aw+3*15.999)/(2*aw))
    check(r['dry']+r['incoming'][-1][1],r['oxide']+r['outgoing'][-2][1]+r['outgoing'][-3][1])
    if r['batches']:
        check(r['working']*c['density']*r['batches'],r['des']+r['roast'])
    else:assert r['working'] is None
    if c==p and t==6:
        for ledger in ['incoming','outgoing','duties']:
            for label,value in r[ledger]:
                export.append(['SX' if sx else 'Direct',ledger,label,round(value,8),'MJ/day' if ledger=='duties' else 'kg/day'])
assert len(export)==46
with open('plant_example.csv','w',newline='',encoding='utf8') as f:
    w=csv.writer(f);w.writerow(['route','ledger','item','value','unit']);w.writerows(export)
print('Plant model passed',len(cases),'scenarios covering stage transfers, mass closure, heating and equipment.')
