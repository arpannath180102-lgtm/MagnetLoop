"""Conditional leach trajectories. CSV input and output live in lab/."""
import csv
from math import exp,log,sqrt
from statistics import mean
from scipy.optimize import brentq,minimize_scalar
from scipy.stats import linregress

def read(name):
    with open(name+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def emit(name,cols,rows):
    with open(name+'.csv','w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(cols.split())
        w.writerows([[round(v,10) if isinstance(v,float) else v for v in row] for row in rows])

def transform(i,x):
    s=(1-x)**(1/3)
    return [x,1-s,1-3*s*s+2*s**3][i]

def predict(i,anchor,t,k,amp):
    t0,x=anchor
    dt=t-t0
    if i==3:return x+amp*(1-exp(-k*dt))
    z=min(1,transform(i,x)+k*dt)
    if i==0:return z
    if i==1:return 1-(1-z)**3
    if z>=1:return 1.
    return brentq(lambda y:transform(i,y)-z,0,1)

def fit(i,anchor,train):
    t0,x=anchor
    def trial(k):
        amp=0.
        if i==3:
            f=[1-exp(-k*(t-t0)) for t,y in train]
            amp=min(1-x,sum(u*(y-x) for u,(t,y) in zip(f,train))/sum(u*u for u in f))
        return sum((predict(i,anchor,t,k,amp)-y)**2 for t,y in train),amp
    limit=3 if i==3 else (1-transform(i,x))/(train[0][0]-t0)
    # Search before and after each possible saturation kink.
    knots=[1e-8,limit] if i==3 else [0]+[(1-transform(i,x))/(t-t0) for t,y in train[::-1]]
    candidates=[minimize_scalar(lambda k:trial(k)[0],bounds=(l,h),method='bounded',
                                 options={'xatol':1e-12}).x for l,h in zip(knots,knots[1:])]
    k=min(knots+candidates,key=lambda a:trial(a)[0])
    return k,trial(k)[1]

def build15():
    results=[];scores=[];points=[];arr=[]
    for code in ('U03','U08'):
        d=[(float(r['h']),float(r['Nd_pct'])/100) for r in read('time_series') if r['study']==code]
        anchor=d[0];train=d[1:]
        models=[]
        for i,name in enumerate(['Film','Surface reaction','Product layer','Empirical plateau']):
            k,a=fit(i,anchor,train)
            fitted=[];held=[]
            for j,(t,y) in enumerate(train):
                q,b=fit(i,anchor,train[:j]+train[j+1:])
                yfit=100*predict(i,anchor,t,k,a)
                ycv=100*predict(i,anchor,t,q,b)
                fitted.append(yfit-100*y);held.append(ycv-100*y)
                points.append([code,name,t,100*y,yfit,ycv,q,100*b if i==3 else ''])
            def rmse(v):return sqrt(mean(x*x for x in v))
            line=[name,k,100*a if i==3 else None,rmse(fitted),rmse(held),abs(held[-1])]
            scores.append([code,*line]);models.append(line)
        results.append(models)
    for r in read('arrhenius_rates'):
        rates=[float(r[f'k{t}_min_inv']) for t in (30,60,80)]
        fitA=linregress([1/(t+273.15) for t in (30,60,80)],list(map(log,rates)))
        ea=-8.314462618*fitA.slope/1000
        reported=float(r['reported_Ea_kJ_mol'])
        arr.append([r['species'],*rates,float(ea),reported,float(ea-reported),float(fitA.rvalue**2)])
    emit('reactor_fits','study model k_h_inv plateau_gain_pp fit_RMSE_pp deletion_RMSE_pp final_absolute_error_pp',scores)
    emit('reactor_predictions','study model time_h observed_pct fitted_pct omitted_pct omitted_k_h_inv omitted_gain_pp',points)
    emit('arrhenius_check','species k30_min_inv k60_min_inv k80_min_inv refit_kJ_mol published_kJ_mol delta_kJ_mol R2',arr)
    return results,arr
if __name__=='__main__':build15()
