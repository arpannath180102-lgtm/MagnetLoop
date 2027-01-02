"""Matched stress scenarios. Run from lab with Python and Node."""
import csv,json,random,subprocess,math
from statistics import median

def read19(name):
    with open(name+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def write19(name,header,rows):
    with open(name+'.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)

def run19():
    base={b:{r['key']:float(r['default']) for r in read19(b+'_inputs')} for b in ('plant','finance','environment')}
    points=[[float(r[k]) for k in ('h','Nd_pct','Fe_pct')] for r in read19('time_series') if r['study']=='U03']
    assert points[2]==[6,95.4,1]
    rng=random.Random(1901)
    ranges=read19('ranges19')
    cases=[]
    for _ in range(2048):
        d={k:v.copy() for k,v in base.items()}
        for r in ranges:
            b,k=r['block'],r['key']
            lo,hi=float(r['low']),float(r['high'])
            assert lo<=base[b][k]<=hi
            d[b][k]=rng.uniform(lo,hi)
        cases.append(dict(d,point=points[2]))
    raw=json.loads(subprocess.check_output(['node','runs19.js'],input=json.dumps(cases),text=True))
    assert len(raw)==len(cases)
    for a,b in raw:
        assert a[2]==b[2]
        for x,y in zip(a,b):
            assert x[:2]==y[:2] and x[3:]==y[3:] and x[2]>=y[2]
            assert all(math.isfinite(v) and v>0 for v in x[1:4])
    rows=[]
    for j,ch in enumerate([3.60,2.18]):
        for m,name in enumerate(['Direct DES','DES + extraction','Sulfuric acid']):
            data=[draw[j][m] for draw in raw]
            pairs=[(x,r[j][2]) for x,r in zip(data,raw) if x[0] and r[j][2][0]]
            wins=sum(x[1]<y[1] and x[2]<y[2] for x,y in pairs)
            def stats(i):
                v=sorted(x[i] for x in data)
                return [round(x,3) for x in (v[102],median(v),v[1945])]
            rows.append([ch,name,len(data),sum(x[0] for x in data),*stats(1),*stats(2),*stats(3),
                         *([len(pairs),wins] if m!=2 else ['',''])])
    write19('stress19',['ChCl_factor','route','draws','eligible']+[k+'_'+p for k in ['MSP_USD_kg','GWP_kgCO2e_kg','oxide_kg_day'] for p in ['p05','median','p95']]+['jointly_eligible_with_acid','lower_MSP_and_GWP'],rows)
    bounds=[]
    for r in read19('filter_metals_2026'):
        a,s=map(float,(r['precip_pct'],r['precip_plusminus']))
        bounds.append([r['element'],*[round(x,5) for x in [max(0,100-a-s),100-a,min(100,100-a+s)]]])
    write19('retained19',['element','low_pct','central_pct','high_pct'],bounds)
    return rows

if __name__=='__main__':
    run19()
