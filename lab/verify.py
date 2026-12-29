"""Independent checks of the published inputs, held-out predictions and error reporting."""
from learn import *
assert len(panels)==17 and len(phase_data)==12
for test in features:
    train=tuple(s for s in features if s!=test)
    for m in [0,1]:
        # Perturb all withheld outcomes. Zero-assay predictions must remain unchanged.
        before=predict(test,train,m)
        saved=data.copy()
        for t in temps:data[test,t]=(100.,100.)
        ridge.cache_clear()
        forecast.cache_clear()
        tune.cache_clear()
        after=predict(test,train,m)
        assert all(a[k]==b[k] for a,b in zip(before,after) for k in (0,1,4))
        data.update(saved)
        ridge.cache_clear()
        forecast.cache_clear()
        tune.cache_clear()
for m,c,a,n,mae,rmse,worst,*other in summary:
    subset=[p-y for mm,s,t,aa,y,p,l,h in answers if mm==m and aa==a and (not c or t!=80)]
    assert len(subset)==n and n==(12 if c else 18)
    assert abs(float(np.mean(np.abs(subset)))-mae)<1e-10
    assert abs(float(np.linalg.norm(subset))/np.sqrt(n)-rmse)<1e-10
assert all(0<=p<=100 and 0<=l<=h<=100 for m,s,t,a,y,p,l,h in answers)
assert abs(score(0,3,True)[1]-1.442)<1e-8
assert len(indices)==46656
print('Passed all 12 held-out outcome perturbation checks and 16 metric rows.')
