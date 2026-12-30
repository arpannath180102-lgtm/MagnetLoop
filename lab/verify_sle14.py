"""Check reported curves by differentiating molar excess Gibbs energy."""
import csv
import math
import cmath
import json
from pathlib import Path

def read(name):
    with open(name+'.csv',encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

properties={r['system']:r for r in read('binary_properties')}
def excess(x,model,a,b):
    u=1-x
    if model=='NRTL':
        g,h=math.exp(-.3*a),math.exp(-.3*b)
        return u*x*(a*g/(x+u*g)+b*h/(u+x*h))
    assert model=='UNIQUAC'
    xs=[u,x]
    vol=[u*5.6718,x*7.5976]
    area=[u*4.424,x*6.392]
    phi=[v/sum(vol) for v in vol]
    theta=[s/sum(area) for s in area]
    tau=[[1,math.exp(-a)],[math.exp(-b),1]]
    return sum(xs[i]*cmath.log(phi[i]/xs[i])+5*area[i]*cmath.log(theta[i]/phi[i])
               -area[i]*cmath.log(sum(theta[j]*tau[j][i] for j in range(2))) for i in range(2))

def temperatures(system,model,p,x):
    g=excess(x,model,*p).real
    deriv=excess(complex(x,1e-20),model,*p).imag/1e-20
    v=properties[system]
    return [1/(1/float(v[f'T{i}_K'])-8.314462618*(math.log(z)+lng)/float(v[f'H{i}_J_mol']))
            for i,(z,lng) in enumerate([(1-x,g-x*deriv),(x,g+(1-x)*deriv)],1)]

def check(a,b):
    assert abs(a-b)<2e-6,(a,b)

pred=read('local_predictions')
scores=read('local_scores')
assert len(pred)==38 and len(scores)==4
raw={(r['system'],float(r['x2'])):float(r['observed_K']) for r in read('liquidus_data')}
html=Path('../docs/index.html').read_text(encoding='utf8')
groups=json.JSONDecoder().raw_decode(html.rsplit('const groups=',1)[1])[0]
assert len(groups)==3
for score in scores:
    system,model=score['system'],score['model']
    p=[float(score[k]) for k in ('p12','p21')]
    def calc(x,params=p):
        return temperatures(system,model,params,float(x))
    for value in calc(score['x2_cross']):
        check(value,float(score['T_cross_K']))
    fitted=[]; held=[]
    rows=[r for r in pred if (r['system'],r['model'])==(system,model)]
    assert {float(r['x2']) for r in rows}=={x for s,x in raw if s==system}
    for r in rows:
        x=float(r['x2'])
        t=raw[system,x]
        check(t,float(r['observed_K']))
        params=[float(r[k]) for k in ('deleted_p12','deleted_p21')]
        for v in calc(r['deleted_x2_cross'],params):
            check(v,float(r['deleted_T_cross_K']))
        y=max(calc(x)); z=max(calc(x,params))
        check(y,float(r['fit_K']));check(z,float(r['heldout_K']))
        check(z-t,float(r['error_K']))
        fitted.append((y-t)**2);held.append((z-t)**2)
    for errors,key in [(fitted,'fit_RMSE_K'),(held,'heldout_RMSE_K')]:
        check(math.sqrt(sum(errors)/len(errors)),float(score[key]))
    group=groups[list(properties).index(system)]
    line=next(m['curve'] for m in group['models'] if m['name']==model)
    assert len(line)==501
    check(line[0],float(properties[system]['T1_K']))
    check(line[-1],float(properties[system]['T2_K']))
    for i in range(1,500):
        check(max(calc(i/500)),line[i])
print('Excess Gibbs derivative checks passed for 2,004 plotted points, 38 withheld predictions and 42 crossings.')
