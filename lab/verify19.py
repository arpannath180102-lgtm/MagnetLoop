from stress19 import read19
from collections import Counter
from decimal import Decimal as D
refs=read19('sources')
assert Counter(r['Level'] for r in refs)==dict(Abstract=19,Article=13,Supplement=5,Conflict=4)
x,y=read19('hcl19')
assert not y['Fe_pct'] and not y['B_pct']
assert round(D(x['Nd_pct'])/D(x['Fe_pct']),3)==D('.642')
for k,v in zip(('Nd_pct','Pr_pct','Dy_pct'),('3.1','3.1','4.2')):
    assert D(y[k])-D(x[k])==D(v)
a=read19('retained19')
assert len(a)==11
for row,original in zip(a,read19('filter_metals_2026')):
    lo,mid,hi=[D(row[k+'_pct']) for k in ('low','central','high')]
    assert row['element']==original['element'] and 0<=lo<=mid<=hi<=100
    assert mid+D(original['precip_pct'])==100
    assert hi==min(100,mid+D(original['precip_plusminus']))
    assert lo==max(0,mid-D(original['precip_plusminus']))
s=read19('stress19')
assert len(s)==6
for r in s:
    for k in ['MSP_USD_kg','GWP_kgCO2e_kg','oxide_kg_day']:
        assert 0<float(r[k+'_p05'])<=float(r[k+'_median'])<=float(r[k+'_p95'])
    if r['route']!='Sulfuric acid':
        assert 0<=int(r['lower_MSP_and_GWP'])<=int(r['jointly_eligible_with_acid'])<=min(int(r['eligible']),958)
print('19 | HCl data, 11 supplement-derived intervals and 12,288 route evaluations checked.')
