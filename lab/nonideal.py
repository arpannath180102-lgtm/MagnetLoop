"""Reproducible binary SLE benchmark. All temperatures in K."""
from data import save
from math import log,exp,sqrt
from statistics import mean
from scipy.optimize import least_squares
R=8.314462618
pairs=['TOPO + thymol','TOPO + capric acid','Hydrocinnamic acid + capric acid']
tm=[(325.87,323.50),(325.87,304.75),(321.16,304.75)]
hf=[(58020,19650),(58020,27500),(16300,27500)]
# S6, mol fraction component 2, temperatures and published activity coefficients
raw=[([323.92,321.98,313.77,303.33,279.62,264.87,260,276.24,312.55],[.98,.97,.62,.34,.06,.02,.24,.36,.86]),
([324.65,322.90,313.78,304.34,284.08,261.78,280.02,289.48,298.25],[1.03,1.03,.62,.37,.09,.01,.55,.70,.88]),
([318.55,309.54,301.38,295.78,291.47,288.65,288.09,293.17,296.38,300.44],[1.06,1,.97,1.01,1,1.03,.89,.93,.92,.95])]
events=[[],[(.3,253.76,258.18),(.4,250.95,257.57),(.5,252.93,258.03),(.6,250.91,254.92),(.7,254.85,None),(.8,254.42,None),(.9,253.04,None)],[(.2,287.12,None),(.3,287.46,None),(.4,288.49,None),(.45,287.77,None),(.7,287.29,None),(.8,287.36,None),(.9,287.31,None)]]
def lng(x,a,b):
    # gE/RT=x(1-x)[a+b(1-2x)]
    return x*x*(a+b*(3-4*x)),(1-x)**2*(a+b*(1-4*x))
def branches(j,x,p):
    return [1/(1/t-R*(log(z)+v)/h) if z>0 else 0 for z,v,t,h in zip([1-x,x],lng(x,*p),tm[j],hf[j])]
def predict(j,x,p):
    return max(branches(j,x,p))
def cross(j,p):
    l,r=0,1
    for _ in range(60):
        x=(l+r)/2
        u,v=branches(j,x,p)
        if u>v:l=x
        else:r=x
    return [x,predict(j,x,p)]
def fit(j,train,n):
    if n==0:return [0.,0.]
    def unpack(p):
        return [float(p[0]),float(p[1]) if n==2 else 0.]
    def residual(p):
        return [predict(j,x,unpack(p))-y for x,y in train]
    trials=[least_squares(residual,[a,b][:n],bounds=([-25,-6][:n],[1,6][:n])) for a,b in [(-1,0),(-6,-1),(-6,1),(0,0)]]
    s=min(trials,key=lambda t:t.cost)
    assert s.success
    return unpack(s.x)
def build(j):
    y,gs=raw[j]
    xs=[.1,.2,.3,.4]+([.45] if j==2 else [])+[.5,.6,.7,.8,.9]
    obs=list(zip(xs,y))
    records=[]
    for x,t,g in zip(xs,y,gs):
        i=int(x>(.5 if j==2 else .6))
        gamma=exp(hf[j][i]/R*(1/tm[j][i]-1/t))/(x if i else 1-x)
        method='MP' if x==.1 or (x==.2 and j!=2) else 'DSC'
        records.append([x,t,i+1,method,g,round(gamma,5)])
    result=[]
    for n in [0,1,2]:
        p=fit(j,obs,n)
        vals=[predict(j,x,p) for x in xs]
        loo=[fit(j,obs[:i]+obs[i+1:],n) for i in range(len(xs))]
        pred=[predict(j,x,pp) for x,pp in zip(xs,loo)]
        def curvature(ab):
            a,b=ab
            return min(1/(x*(1-x))-2*a-6*b*(1-2*x) for x in (i/1000 for i in range(1,1000)))
        assert min(map(curvature,[p]+loo))>0
        def rmse(v):return sqrt(mean((a-b)**2 for a,b in zip(y,v)))
        result.append(dict(p=p,fit=vals,loo=pred,rmse=rmse(vals),cv=rmse(pred),cross=cross(j,p),rangeK=[min(cross(j,q)[1] for q in loo),max(cross(j,q)[1] for q in loo)]))
    return dict(name=pairs[j],tm=tm[j],hf=hf[j],data=records,models=result,events=events[j])
binary=[build(j) for j in range(3)]
if __name__=='__main__':
    for item in binary:
        print(item['name'],[(row[4],row[5])for row in item['data']])
        for m in item['models']:print(m['p'],m['rmse'],m['cv'],m['cross'],m['rangeK'])
names=['Ideal','Symmetric','Asymmetric']
def export_tables():
    save('liquidus_data','system x2 observed_K solid_index method gamma_published gamma_rebuilt',[[b['name'],*row] for b in binary for row in b['data']])
    save('thermal_events','system x2 first_K second_K',[[b['name'],*row] for b in binary for row in b['events']])
    save('binary_properties','system T1_K T2_K H1_J_mol H2_J_mol',[[b['name'],*b['tm'],*b['hf']] for b in binary])
    save('model_scores','system model a b training_RMSE_K heldout_RMSE_K crossing_x2 crossing_K deleted_min_K deleted_max_K',[[b['name'],names[n],*m['p'],m['rmse'],m['cv'],*m['cross'],*m['rangeK']] for b in binary for n,m in enumerate(b['models'])])
    save('predictions','system model x2 observed_K fitted_K withheld_K withheld_minus_observed_K',[[b['name'],names[n],row[0],row[1],m['fit'][i],m['loo'][i],m['loo'][i]-row[1]] for b in binary for n,m in enumerate(b['models']) for i,row in enumerate(b['data'])])
export_tables()
