"""Independent audit of 2026 inputs. Run from lab/ or via build.py."""
import csv
from pathlib import Path
from itertools import combinations
import numpy as np

def read(name):
    with Path(name+'.csv').open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def emit(name,cols,rows):
    with open(name+'.csv','w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(cols.split())
        w.writerows(rows)

def run():
    b=np.array([list(map(float,row.values())) for row in read('ultrasound_2026')])
    assert b.shape==(27,7) and np.array_equal(b[:,0],np.arange(1,28))
    z=(b[:,1:5]-[50,3,2.5,75])/[30,2,1.5,45]
    assert np.all(np.isin(z,[-1,0,1])) and np.all((z[:24]**2).sum(1)==2)
    assert np.all(z[24:]==0) and len(np.unique(z,axis=0))==25
    X=np.column_stack([np.ones(27),z,*[z[:,i]*z[:,j] for i,j in combinations(range(4),2)],z*z])
    y=b[:,5:]
    assert np.linalg.matrix_rank(X)==15
    def fit(mask):
        return np.linalg.lstsq(X[mask],y[mask],rcond=None)[0]
    coef=fit(np.ones(len(X),bool))
    fitted=X@coef
    pure=((y[-3:]-y[-3:].mean(0))**2).sum(0)
    sst=((y-y.mean(0))**2).sum(0)
    r2=1-((y-fitted)**2).sum(0)/sst
    assert np.linalg.matrix_rank(X[:24])==14
    # Centre holdout leaves an unidentified intercept-curvature combination.
    cv=np.array([X[j]@fit(np.arange(27)!=j) for j in range(24)])
    mae=np.abs(cv-y[:24]).mean(0)
    assert abs(r2[1]-.9437)<.0001 and abs(pure[1]-4.85)<.01
    assert pure[0]>1000 and r2[0]<.9
    stats=[]
    for i,metal in enumerate(['Pr','Dy']):
        stats.append([metal,[.9875,.9437][i],round(r2[i],6),[.6659,4.85][i],round(pure[i],5),round(mae[i],4),'hold' if not i else 'consistent to rounding'])
    emit('response_audit','metal published_R2 refit_R2 published_pure_error_SS_pp2 rebuilt_pure_error_SS_pp2 boundary_LOO_MAE_pp disposition',stats)
    emit('response_diagnostics','run Pr_fitted Dy_fitted Pr_held_out Dy_held_out',[[i+1,*np.round(fitted[i],5),*(np.round(cv[i],5) if i<24 else ['',''])] for i in range(27)])
    h=read('hdes_2026')
    stages=[]
    for row in h:
        e,s=float(row['extraction_pct']),float(row['strip_pct'])
        delivered=e*s/100
        assert abs((100-e)+(e-delivered)+delivered-100)<1e-9
        stages.append([row['element'],e,s,round(100-e,6),round(e-delivered,6),round(delivered,6)])
    emit('hdes_balance','element extraction_pct strip_pct raffinate_g organic_remaining_g strip_g_per_100g_initial',stages)
    m=read('filter_metals_2026')
    assert len(m)==11 and abs(sum(float(x['feed_wt_pct']) for x in m)-97.66)<.01
    cycles=read('filter_cycles_2026')
    assert [int(x['cycle']) for x in cycles]==list(range(5,51,5))
    for r in [*cycles,*m,*h]:
        assert all(np.isfinite(float(x)) and 0<=float(x)<=100 for x in list(r.values())[1:])
    print(stats,stages)
    return stats,stages

if __name__=='__main__':
    run()
