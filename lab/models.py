"""Recreate data read from the published figure panels and fit within each series."""
from math import exp,log,sqrt
from data import save
from itertools import product
from statistics import mean
nd_y=[219,181,139,121,88,59,54]
fe_y=[772,769,768,764,742,734,694]
yang=[[t,round(5+(593-y)*25/505,1),round((796-z)*.03/83,3)] for t,y,z in zip(range(3,10),nd_y,fe_y)]
yadav=[[2,84.8,.6],[4,91.8,.8],[6,95.4,1],[8,95.6,1.2],[10,95.9,1.3]]
save('time_series','study figure method h Nd_pct Fe_pct', [['U03','4e','printed label',*a]for a in yadav]+[['U08','9c','approximate digitisation',*a]for a in yang])
ny=[116,142,248,249,336,378]
cold=[113,390,428,503,579,612]
hot=[678,732,740,756,767,784]
ratios=[[r,round((855-y)/25,1),round(10+(797-z)*100/686,1),round(10+(797-w)*100/686,1)]for r,y,z,w in zip(range(1,7),ny,cold,hot)]
save('ratio_screen','study figure method EG_per_MA Nd_pct viscosity_25C_mPa_s viscosity_80C_mPa_s',[['U08','8a and 8b','approximate digitisation',*r]for r in ratios])
save('marker_positions','figure crop_left_px crop_top_px marker_type y_pixels',[[fig,x,y,m,' '.join(map(str,a))]for fig,x,y,m,a in [('9c',404,2450,'Nd',nd_y),('9c',404,2450,'Fe',fe_y),('8a',300,300,'Nd',ny),('8b',1720,300,'25C',cold),('8b',1720,300,'80C',hot)]])
def fit(d,kind):
    # First observed point fixed for both fits. Solve slope/amplitude exactly at each rate.
    t0,y0,_=d[0]
    def trial(k):
        def x(t):return (t-t0) if k==0 else 1-exp(-k*(t-t0))
        b=sum(x(t)*(y-y0) for t,y,_ in d)/sum(x(t)**2 for t,_,_ in d)
        b=max(0,b) if not k else min(100-y0,max(0,b))
        pred=lambda t:y0+b*x(t)
        return sum((pred(t)-y)**2 for t,y,_ in d),b,pred
    k=0 if kind=='linear' else min((i/1000 for i in range(1,3001)),key=lambda k:trial(k)[0])
    err,b,fn=trial(k)
    return k,b,sqrt(err/(len(d)-1)),fn
stats=[]
series=[]
for name,ds in [('U03',yadav),('U08',yang)]:
    lines=[]
    for kind in ['linear','plateau']:
        k,b,rmse,fn=fit(ds,kind)
        held=fit(ds[:-1],kind)[3](ds[-1][0])
        lines.append([kind,round(k,3) or None,round(b,4),round(rmse,3),round(held,3),round(abs(held-ds[-1][1]),3)])
        stats.append([name,*lines[-1]])
    series.append([ds,lines])
save('fit_summary','study model k_per_h amplitude_pp_or_slope_pp_per_h RMSE_pp heldout_prediction_pct heldout_absolute_error_pp',stats)
# 2-pixel reading sensitivity, 7 independently perturbed Nd coordinates.
# Accelerated by precomputing regressors, then comparing bounded residuals.
def perturb():
    choices=[]
    for i in range(1,3001):
        k=i/1000
        x=[1-exp(-k*t) for t in range(1,7)]
        choices.append((k,x,sum(a*a for a in x)))
    estimates=[]
    for signs in product([-1,1],repeat=7):
        y=[5+(593-v-2*s)*25/505 for s,v in zip(signs,nd_y)]
        dy=[a-y[0] for a in y[1:]]
        def criterion(row):
            k,x,xx=row
            xy=sum(a*b for a,b in zip(x,dy))
            b=max(0,min(100-y[0],xy/xx))
            return b*b*xx-2*b*xy
        estimates.append(min(choices,key=criterion)[0])
    return min(estimates),max(estimates)
bounds=perturb()
R=8.314462618
eg=[(260.6,9958),(260.8,11623)]
ma=(411.9,26900)
def branch(x,p):
    return 1/(1/p[0]-R*log(x)/p[1]) if x>0 else 0
def cross(pair):
    l,h=0,1
    for _ in range(70):
        x=(l+h)/2
        if branch(x,ma)<branch(1-x,pair):l=x
        else:h=x
    return x,branch(x,ma)
def gamma(x,temp):return exp(-ma[1]/R*(1/temp-1/ma[0]))/x
save('fusion','compound T_K H_J_mol reference URL', [['EG',*p,label,'https://webbook.nist.gov/cgi/cbook.cgi?ID=C107211&Mask=4']for p,label in zip(eg,['Nikolaev and Rabinovich 1967','Parks and Kelley 1925'])]+[['Maleic acid',*ma,'Guo et al. 2010','https://webbook.nist.gov/cgi/cbook.cgi?ID=C110167&Mask=4']])
thermo=[]
for p in eg:
    x,T=cross(p)
    assert abs(branch(x,ma)-branch(1-x,p))<1e-7
    for r,*_ in ratios:
        z=1/(1+r)
        thermo.append([*p,round(x,7),round(T,4),r,round(max(branch(z,ma),branch(1-z,p))-273.15,3),round(gamma(z,353.15),5)])
save('ideal_screen','EG_T_K EG_H_J_mol eutectic_x_MA eutectic_K EG_per_MA ideal_liquidus_C MA_gamma_limit_at_80C',thermo)
print(stats,bounds,ratios,yang,thermo[:2])
