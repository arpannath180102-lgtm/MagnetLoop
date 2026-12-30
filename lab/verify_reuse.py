"""Track each original parcel separately and compare against the JS stock model."""
import csv, json, subprocess
from itertools import product
from math import isclose

with open('reuse_pixels.csv') as f:
    pixels=list(csv.DictReader(f))
assert [int(r['cycle']) for r in pixels]==list(range(1,7))
points=[[int(r['E_y']),int(r['S_y'])] for r in pixels]
assert points==[[130,167],[132,176],[134,171],[141,173],[145,181],[172,196]]
cases=list(product(range(1,7),(0,.02,.5,.99),(0,.5,1),(-1,0,1)))
js="""const fn=require('./reuse.js'),[points,cases]=JSON.parse(require('fs').readFileSync(0,'utf8'));
console.log(JSON.stringify(cases.map(([n,l,c,k])=>fn(points,n,l,c,5,.5,k))))"""
results=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps([points,cases]).encode()))
def check(a,b):
    assert isclose(a,b,abs_tol=1e-10,rel_tol=1e-12),(a,b)
summary=[]
for (n,loss,carry,k),r in zip(cases,results,strict=True):
    stripped=discard=raff=0
    for i in range(n):
        mass=.4*(596-points[i][0]+k)/467
        raff+=.4-mass
        for j in range(i,n):
            transfer=mass*(596-points[j][1]+k)/514
            stripped+=transfer
            mass-=transfer
            keep=0 if j==n-1 else carry*(1-loss)
            discard+=mass*(1-keep)
            mass*=keep
    for name,amount in [('delivered',stripped),('out',discard),('raff',raff)]:
        check(r[name],amount*60/n)
    check(r['delivered']+r['out']+r['raff'],24)
    check(r['yieldPct'],100*stripped/(.4*n))
    fresh=sum(1 if i%n==0 else loss for i in range(60))
    check(r['solvent'],fresh)
    check(r['unit'],(5*fresh+.5*(60-60/n))/(stripped*60/n))
    for i,(_,e,s,start,loaded,strip,reject,waste,end) in enumerate(r['rows']):
        check(start+.4,strip+reject+waste+end)
        check(start,0 if i==0 else r['rows'][i-1][-1])
        check(strip,loaded*s/100)
    check(end,0)
    if loss==.02 and k==0 and carry!=.5:
        summary.append([n,carry,*[round(r[key],6) for key in ('yieldPct','solvent','delivered','raff','out','cost','unit')]])
with open('reuse_examples.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow('uses available_fraction recovery_pct fresh_L strip_mmol raffinate_mmol uncredited_mmol partial_USD USD_per_mmol'.split())
    w.writerows(summary)
print('Passed',len(cases),'reuse scenarios against individual parcel balances and partial costs.')
