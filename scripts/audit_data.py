"""Cross-check the release in physical units and exact decimal arithmetic."""
import csv
from decimal import Decimal as D
from pathlib import Path
import numpy as np

def rows(name):
    with (Path(__file__).resolve().parents[1]/'lab'/(name+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

refs=rows('sources')
assert len(set(r['ID'] for r in refs))==41
assert sum(int(r['Year'])>=2020 for r in refs)==39
assert sum(r['Year']=='2026' for r in refs)==16
assert all(r['Check'] and r['Level'] and r['Interpretation'] for r in refs)
assert {r['ID'] for r in refs if r['Level']=='Conflict'}=={'U04','U05','R05','K01'}
for r in rows('hdes_balance'):
    e,s=D(r['extraction_pct']),D(r['strip_pct'])
    assert D(r['strip_g_per_100g_initial'])==e*s/100
    assert D(r['raffinate_g'])==100-e
    assert D(r['organic_remaining_g'])==e*(100-s)/100
assert sum(D(r['feed_wt_pct']) for r in rows('filter_metals_2026'))==D('97.66')
data=rows('ultrasound_2026')
x=np.array([[float(r[k]) for k in ('amplitude_pct','pulp_pct','acetic_M','time_min')] for r in data])
design=np.column_stack([np.ones(len(x)),x]+[x[:,i]*x[:,j] for i in range(4) for j in range(i+1)])
def predict(mask,y):
    q,r=np.linalg.qr(design[mask])
    assert np.linalg.matrix_rank(r)==15
    return design@np.linalg.solve(r,q.T@y[mask])
for rec in rows('response_audit'):
    metal=rec['metal']
    y=np.array([float(r[metal+'_pct']) for r in data])
    fit=predict(slice(None),y)
    r2=1-np.sum((y-fit)**2)/np.sum((y-y.mean())**2)
    assert abs(r2-float(rec['refit_R2']))<5.01e-7
    err=[]
    for i,row in enumerate(rows('response_diagnostics')):
        assert abs(float(row[metal+'_fitted'])-fit[i])<5.01e-6
        if i<24:
            pred=predict(np.arange(len(x))!=i,y)[i]
            assert abs(pred-float(row[metal+'_held_out']))<5.01e-6
            err.append(abs(y[i]-pred))
    assert abs(np.mean(err)-float(rec['boundary_LOO_MAE_pp']))<5.01e-5
    pure=sum(np.sum((y[group]-np.mean(y[group]))**2) for group in
             [np.all(x==v,axis=1) for v in np.unique(x,axis=0)])
    assert abs(pure-float(rec['rebuilt_pure_error_SS_pp2']))<5.01e-6
print('41 evidence records, decimal balances, independent physical-unit QR fits and 48 held-out predictions passed.')
