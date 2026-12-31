"""Compare the JS core-radius solution to Python outputs and audit Arrhenius slopes."""
from itertools import product
from math import log,sqrt
import subprocess,json
from reactor15 import read,emit

def close(x,y,tol=1e-6):
    assert abs(x-y)<tol,(x,y)

obs=read('time_series')
cases=[];answers=[]
for m in read('reactor_fits'):
    s=m['study']
    i=['Film','Surface reaction','Product layer','Empirical plateau'].index(m['model'])
    d=[r for r in obs if r['study']==s]
    anchor=[float(d[0]['h']),float(d[0]['Nd_pct'])]
    rows=[r for r in read('reactor_predictions') if r['study']==s and r['model']==m['model']]
    assert len(rows)==len(d)-1
    fit=[];cv=[]
    for r,o in zip(rows,d[1:],strict=True):
        t=float(r['time_h']);y=float(r['observed_pct'])
        close(t,float(o['h']));close(y,float(o['Nd_pct']))
        for k,a,out in [(m['k_h_inv'],m['plateau_gain_pp'],r['fitted_pct']),
                        (r['omitted_k_h_inv'],r['omitted_gain_pp'],r['omitted_pct'])]:
            cases.append([i,anchor,t,float(k),float(a or 0)])
            answers.append(float(out))
        fit.append((float(r['fitted_pct'])-y)**2)
        cv.append((float(r['omitted_pct'])-y)**2)
    close(sqrt(sum(fit)/len(fit)),float(m['fit_RMSE_pp']))
    close(sqrt(sum(cv)/len(cv)),float(m['deletion_RMSE_pp']))
    close(sqrt(cv[-1]),float(m['final_absolute_error_pp']))
sizes=list(product([2,5,6,9],[100,1000,2000],[25,50],[8,24],[0,1,3],[60,80],[1,2]))
js=open('reactor.js').read().split(';(()=>')[0]+"""
const [pred,sizes]=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify([pred.map(r=>curve15(...r)),sizes.map(r=>size15(...r))]))"""
pred,results=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps([cases,sizes]).encode()))
assert len(answers)==80
for x,y in zip(pred,answers,strict=True):close(x,y)
for (t,m,l,h,u,f,n),(count,w,v) in zip(sizes,results,strict=True):
    assert count*(t+u)<=h<(count+1)*(t+u)
    if count:
        close(w*l*count*n,m);close(v*f/100,w)
    else: assert w is None and v is None
def activation(rates):
    xs=[1/(273.15+t) for t in [30,60,80]]
    ys=list(map(log,rates))
    pairs=[(0,1),(0,2),(1,2)]
    return -8.314462618e-3*sum((xs[i]-xs[j])*(ys[i]-ys[j]) for i,j in pairs)/sum((xs[i]-xs[j])**2 for i,j in pairs)
bounds=[]
for source,r in zip(read('arrhenius_rates'),read('arrhenius_check'),strict=True):
    rates=[float(source[f'k{t}_min_inv']) for t in (30,60,80)]
    close(activation(rates),float(r['refit_kJ_mol']))
    energies=[activation([x+y for x,y in zip(rates,delta)]) for delta in product([-.000005,.000005],repeat=3)]
    ok=min(energies)<=float(r['published_kJ_mol'])<=max(energies)
    assert ok==(source['species']!='Y')
    bounds.append([source['species'],min(energies),max(energies),ok])
emit('arrhenius_rounding','species low_kJ_mol high_kJ_mol includes_published',bounds)
print('Checked 80 kinetic predictions,',len(sizes),'batch cases and five Arrhenius fits including 40 rounding corners.')
