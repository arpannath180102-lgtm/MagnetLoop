"""Rebuild the Monte Carlo results with vectorised parcel tracking."""
import csv
import json
import subprocess
import numpy as np

def read(path):
    with open(path, encoding='utf8') as f:
        return list(csv.DictReader(f))

bounds=[[float(r['low']),float(r['high'])] for r in read('risk_inputs.csv')]
pts=[[int(r['E_y']),int(r['S_y'])] for r in read('reuse_pixels.csv')]
N=4096
seeds=[2026,17,42,97,1201,2027,4096,65535]
js="""const [pts,bounds,seeds]=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(seeds.map(s=>require('./risk.js')(require('./reuse.js'),pts,bounds,80,95,s))))"""
runs=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps([pts,bounds,seeds]).encode()))

def samples(seed):
    t=np.arange(1,N*14+1,dtype=np.uint32)*np.uint32(0x6D2B79F5)+np.uint32(seed)
    t=(t^(t>>15))*(t|1)
    t^=t+(t^(t>>7))*(t|61)
    u=((t^(t>>14))/2**32).reshape(N,2,7)
    lo,hi=np.array(bounds).T
    return (lo+u*(hi-lo)).transpose(1,2,0)

def parcels(n,x):
    loss,avail,delta,price,wash,factor,rinse=x
    recovered=np.zeros(N)
    for i in range(n):
        mass=.4*(596-pts[i][0]+delta)/467
        for j in range(i,n):
            stripped=mass*(596-pts[j][1]+delta)/514
            recovered+=stripped
            mass=(mass-stripped)*(1-loss/100)*avail/100
    recovered*=60/n
    washes=60-60/n
    litres=60/n+washes*loss/100
    return np.stack([100*recovered/24,litres,(litres*price+washes*wash)/recovered,
                     (litres*factor+washes*rinse)/recovered],axis=1)

def check(x,y):
    np.testing.assert_allclose(x,y,atol=1e-10,rtol=1e-10,equal_nan=True)

def write(name,header,data):
    with open(name+'.csv','w',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(header.split())
        w.writerows(data)

summaries=[]
effects=[]
for seed,run in zip(seeds,runs,strict=True):
    a,b=samples(seed)
    means=[]
    passed=[]
    for n,r in enumerate(run,1):
        assert r['n']==n
        y=parcels(n,a)
        mu=y.mean(axis=0)
        means.append(mu)
        check(r['avg'],mu)
        check([r['q05'],r['q95']],np.quantile(y,[.05,.95],axis=0,method='inverted_cdf'))
        rate=np.mean(y[:,0]>=80)*100
        check(r['pass'],rate)
        assert r['eligible']==(rate>=95)
        passed.append(rate>=95)
        var=y.var(axis=0,ddof=1)
        var[np.ptp(y,axis=0)==0]=np.nan
        for j,name in enumerate(read('risk_inputs.csv')):
            hybrid=a.copy()
            hybrid[j]=b[j]
            st=np.mean((y-parcels(n,hybrid))**2,axis=0)/(2*var)
            check(np.array(r['effects'][j],dtype=float),st)
            if seed==2026:
                effects.append([n,name['name'],*['' if np.isnan(v) else round(v,7) for v in st]])
    obj=np.array(means)*[-1,1,1,1]
    for i,r in enumerate(run):
        dominated=np.all(obj<=obj[i],axis=1)&np.any(obj<obj[i],axis=1)&passed
        assert r['front']==(passed[i] and not dominated.any())
        summaries.append([seed,i+1,round(r['pass'],6),*[round(v,7) for v in means[i]],r['eligible'],r['front']])
write('risk_summary','seed uses pass_pct mean_recovery_pct mean_fresh_L mean_USD_per_mmol mean_kgCO2e_per_mmol eligible frontier',summaries)
write('risk_effects','uses input recovery_ST fresh_ST cost_ST climate_ST',effects)
print('Verified 48 schedule summaries, 1,344 total-effect entries and frontier decisions across eight seeds.')
