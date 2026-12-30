"""Local composition models for S03. Constant, dimensionless parameters."""
from math import log,exp,sqrt
from scipy.optimize import least_squares,brentq
from statistics import mean
import csv

R=8.314462618
# Original UNIFAC structural increments (DDBST groups 9,12,2,42 and 1,2,42).
rq=[(5*.5313+1.0396+.6744+1.3013,5*.4+.660+.54+1.224),
    (.9011+8*.6744+1.3013,.848+8*.54+1.224)]

def gamma_log(x,model,p):
    u=1-x
    a,b=p
    if model=='NRTL':
        g,h=exp(-.3*a),exp(-.3*b)
        m=u+x*h
        n=x+u*g
        return x*x*(b*(h/m)**2+a*g/n**2),u*u*(a*(g/n)**2+b*h/m**2)
    (r,q),(s,t)=rq
    v=u*r+x*s
    w=u*q+x*t
    theta=u*q/w
    phi=x*t/w
    g,h=exp(-a),exp(-b)
    m=theta+phi*h
    n=phi+theta*g
    def term(ri,qi,den,z):
        f=ri/v
        k=f*w/qi
        return log(f)+1-f-5*qi*(log(k)+1-k)+qi*(1-log(den)-z)
    return term(r,q,m,theta/m+phi*g/n),term(s,t,n,phi/n+theta*h/m)

def branches(b,x,model,p):
    return [1/(1/t-R*(log(z)+v)/h) for z,v,t,h in
            zip((1-x,x),gamma_log(x,model,p),b['tm'],b['hf'])]

def fit(b,model,train):
    def err(p):
        return [max(branches(b,x,model,p))-y for x,y in train]
    trials=[least_squares(err,start,bounds=(-12,12),max_nfev=500)
            for start in [(0,0),(-2,-2),(3,-3),(-3,3),(-6,1),(1,-6)]]
    best=min((s for s in trials if s.success),key=lambda s:s.cost)
    p=list(map(float,best.x))
    # A monotone activity ratio screens for loss of liquid convexity.
    last=-float('inf')
    for i in range(1,1000):
        x=i/1000
        l,r=gamma_log(x,model,p)
        ratio=log(x/(1-x))+r-l
        assert ratio>last,(model,p,x)
        last=ratio
    def diff(x):
        l,r=branches(b,x,model,p)
        return l-r
    x=brentq(diff,1e-8,1-1e-8)
    return p,[x,max(branches(b,x,model,p))]

def build14(binary):
    scores=[]; rows=[]; result=[]
    with open('contact14.csv',encoding='utf8') as f:
        contact=list(csv.reader(f))[1:]
    for j,b in enumerate(binary):
        assert b['name']==contact[j][0]
        data=[r[:2] for r in b['data']]
        models=[]
        for name in (['NRTL','UNIQUAC'] if j==2 else ['NRTL']):
            p,cross=fit(b,name,data)
            train=[];cv=[]; folds=[]
            for i,(x,t) in enumerate(data):
                q,xc=fit(b,name,data[:i]+data[i+1:])
                folds.append(xc[1])
                tfit=max(branches(b,x,name,p))
                test=max(branches(b,x,name,q))
                train.append(tfit); cv.append(test)
                rows.append([b['name'],name,x,t,tfit,test,test-t,*q,*xc])
            def rmse(ts):
                return sqrt(mean((t-y)**2 for t,(_,y) in zip(ts,data)))
            scores.append([b['name'],name,*p,rmse(train),rmse(cv),*cross,min(folds),max(folds)])
            models.append(dict(name=name,p=p,cross=cross,rmse=rmse(train),cv=rmse(cv),fit=train,loo=cv,span=[min(folds),max(folds)]))
        result.append(dict(contact=list(map(float,contact[j][1:])),models=models))
    for path,header,body in [('local_scores','system model p12 p21 fit_RMSE_K heldout_RMSE_K x2_cross T_cross_K min_deleted_K max_deleted_K',scores),
       ('local_predictions','system model x2 observed_K fit_K heldout_K error_K deleted_p12 deleted_p21 deleted_x2_cross deleted_T_cross_K',rows)]:
        with open(path+'.csv','w',encoding='utf8',newline='') as f:
            w=csv.writer(f);w.writerow(header.split())
            for row in body:w.writerow([round(v,9) if isinstance(v,float) else v for v in row])
    return result
