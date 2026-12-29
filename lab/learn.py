"""Grouped checks on Yang's Table 5 only. Separate the value of one assay from zero-assay performance."""
from data import save,rows
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from statistics import mean
from math import sqrt
from itertools import combinations,product
from functools import lru_cache
# Yang, Table 4. Retain the authors' labels, including MAL.
features={'EG:MA':(6.03,2.82),'EG:CA':(4.19,3.24),'EG:MAL':(6.34,2.66),'PRO:MA':(5.35,2.04),'GLY:MA':(5.16,1.63),'GLY:MAL':(5.42,1.53)}
data={(s,t):(nd,fe) for src,loc,s,t,nd,fe,_ in rows if src=='U08' and loc=='Table 5'}
assert len(data)==18
temps=[70,80,90]
def X(s,t):
    return [*features[s],t]
save('ml_inputs','source solvent polyol_mol_L acid_mol_L leach_C Nd_pct Fe_pct',[['U08 Tables 4-5',s,*X(s,t),*v] for (s,t),v in data.items()])
algos=['Temperature mean','Ridge regression','80 °C unchanged','80 °C + mean change','Tuned ridge']
def bound(x):
    return min(100.,max(0.,float(x)))
@lru_cache(None)
def ridge(train,metal,alpha):
    coords=[(s,t) for s in train for t in temps]
    model=make_pipeline(StandardScaler(),Ridge(alpha=alpha))
    model.fit([X(*key) for key in coords],[data[key][metal] for key in coords])
    return model
@lru_cache(None)
def forecast(test,train,metal,alpha):
    assert test not in train
    return [bound(x) for x in ridge(train,metal,alpha).predict([X(test,t) for t in temps])]
@lru_cache(None)
def tune(train,metal):
    def loss(a):
        return mean(abs(estimate-data[g,t][metal]) for g in train for t,estimate in zip(temps,forecast(g,tuple(s for s in train if s!=g),metal,a)))
    return min((.1,1.,10.,100.),key=loss)
def predict(test,train,metal,alpha=1):
    assert test not in train
    train=tuple(train)
    pred=forecast(test,train,metal,alpha)
    tuned=forecast(test,train,metal,tune(train,metal))
    out=[]
    for i,t in enumerate(temps):
        avg=mean(data[s,t][metal] for s in train)
        vals=[avg,bound(pred[i])]
        if t!=80:
            anchor=data[test,80][metal]
            vals+=[anchor,bound(anchor+mean(data[s,t][metal]-data[s,80][metal] for s in train))]
        else:vals.extend([None,None])
        vals.append(tuned[i])
        out.append(vals)
    return out
answers=[]
for metal in (0,1):
    for s in features:
        train=[v for v in features if v!=s]
        full=predict(s,train,metal)
        delete=[predict(s,list(group),metal) for group in combinations(train,4)]
        for i,t in enumerate(temps):
            for a,p in enumerate(full[i]):
                if p is None:continue
                sub=[m[i][a] for m in delete]
                answers.append([metal,s,t,a,data[s,t][metal],p,min(sub),max(sub)])
assert len(answers)==156
def score(m,a,common,exclude=None):
    vals=[p-y for metal,s,t,algo,y,p,_,_ in answers if metal==m and a==algo and (not common or t!=80) and s!=exclude]
    return [len(vals),mean(map(abs,vals)),sqrt(mean(v*v for v in vals)),max(map(abs,vals))]
summary=[]
for m in (0,1):
    for common in (False,True):
        for a in (range(5) if common else [0,1,4]):
            deletions=[score(m,a,common,s)[1] for s in features]
            summary.append([m,int(common),a,*score(m,a,common),min(deletions),max(deletions)])
save('ml_scores','element test_C model n MAE_pp RMSE_pp max_abs_error_pp min_MAE_omit_one_evaluation_group max_MAE_omit_one_evaluation_group',[['Nd' if not m else 'Fe','70+90' if c else '70+80+90',algos[a],*v] for m,c,a,*v in summary])
save('ml_predictions','element withheld_pair test_C model measured_pct predicted_pct signed_error_pp min_reduced_train_pred max_reduced_train_pred',[['Nd' if not m else 'Fe',s,t,algos[a],y,p,p-y,l,h] for m,s,t,a,y,p,l,h in answers])
save('ridge_sensitivity','element alpha MAE_all_18_pp',[[['Nd','Fe'][m],alpha,mean(abs(p[1]-data[s,t][m]) for s in features for t,p in zip(temps,predict(s,[v for v in features if v!=s],m,alpha)))]for m in [0,1] for alpha in [.1,1,10]])
panels=[['U03','Fig. 4'+p,setting,nd,fe]for p,items in [
 ('a',[('ChCl:urea',9.4,16.7),('EG:malonic',78.7,83.4),('EG:maleic',89.4,4.3),('ChCl:malonic',95.2,.9)]),
 ('b',[('2:1',76.8,1.5),('1:2',92.4,7.8),('1:1',95.4,.9)]),
 ('c',[('1:100',94.9,1.3),('1:50',95.7,1),('1:25',95.1,.9),('1:20',95.5,.7),('1:16',94.7,.6)]),
 ('d',[(25,74.8,.6),(40,77.1,.8),(60,90.8,.9),(80,95.1,1.1),(100,95.6,1.3)])] for setting,nd,fe in items]
save('yadav_panels','source panel setting Nd_pct Fe_pct',panels)
phase_data=[]
for solvent,oxide,iron,hem in [('CC:LAC 1:2',64,94,3.6),('GUC:LAC 1:2',100,99,6.8),('EG:MA 4:1',100,100,.5)]:
    phase_data.extend([['W05','Fig. 1 text',solvent,'Nd2O3',oxide,None],['W05','Fig. 2 text',solvent,'metallic Fe',None,iron],['W05','Fig. 2 text',solvent,'Fe2O3',None,hem]])
phase_data.extend([['W05','Figs. 3–4 discussion','GUC:LAC 1:2',sample,nd,fe]for sample,nd,fe in [('untreated magnet',83,85),('roasted magnet',27,4.7),('7:3 Fe2O3/Nd2O3',100,6.2)]])
save('heo_phases','source location solvent feed Nd_pct Fe_pct',phase_data)
if __name__=='__main__':
    for row in summary: print([round(i,5)for i in row])

selections=[[['Nd','Fe'][m],s,tune(tuple(u for u in features if u!=s),m)] for m in range(2) for s in features]
save('inner_selection','metal withheld chosen_alpha',selections)
# Resample paired held-out formulation losses, keeping temperatures together.
indices=np.array(list(product(range(6),repeat=6)))
comparisons=[]
for m in [0,1]:
    for ref,alt,common in [(0,4,False),(0,3,True),(2,3,True)]:
        def err(g,k):
            return mean(abs(y-p)for metal,s,t,a,y,p,_,_ in answers if m==metal and g==s and a==k and (not common or t!=80))
        d=np.array([err(s,ref)-err(s,alt) for s in features])
        low,high=np.quantile(d[indices].mean(axis=1),[.025,.975])
        comparisons.append([m,ref,alt,int(common),float(d.mean()),float(low),float(high),int((d>0).sum())])
save('paired_sensitivity','metal baseline alternative scope MAE_reduction_pp p025_pp p975_pp improved_pairs',[['Nd' if not m else 'Fe',algos[r],algos[a],'70+90' if c else 'all',*rest]for m,r,a,c,*rest in comparisons])
