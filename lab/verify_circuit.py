"""Solve all stage balances simultaneously as an independent check of JS recursion."""
from pathlib import Path
import subprocess,json
import numpy as np
from scipy.optimize import least_squares
from data import save,balance
js=Path('process.js').read_text().replace('@@U05@@',json.dumps([row[2:] for row in balance]))
js+="""
const runs=[];
for(let F of [.1,.4,1,2,3,4.39])for(let R of [.5,1,1.5,2,2.5,3,4])for(let n=1;n<=6;n++)runs.push([F,R,n,bank(F,R,n)]);
console.log(JSON.stringify({runs,knots,initial:study(1,4.39,2,3,4,1)}))
"""
result=json.loads(subprocess.check_output(['node','-e',js]))
pts=np.array(result['knots'])
save('yu_curve','aqueous_g_L organic_g_L origin',[[x,y,'assumed' if x==0 else 'Yu Fig. 8b digitised']for x,y in pts])
audit6=[]
for F,R,n,z in result['runs']:
    def balance_error(xs):
        ys=np.interp(xs,pts[:,0],pts[:,1])
        return np.r_[F,xs[:-1]]-xs+R*(np.r_[ys[1:],0.]-ys)
    # Independent starting point, no reference to the stage simulation.
    start=min(F,pts[-1,0])*.6**np.arange(1,n+1)
    fit=least_squares(balance_error,start,bounds=(0.,pts[-1,0]),xtol=1e-14,gtol=1e-14,ftol=1e-14)
    err=max(abs(fit.fun))
    if z:
        delta=max(abs(fit.x-np.array(z['st'])[:,2]))
        assert delta<2e-6,(F,R,n,delta,err)
        audit6.append([F,R,n,'solved',z['r']*1000,fit.x[-1]*1000,delta,err])
    else:
        assert err>1e-5
        audit6.append([F,R,n,'outside curve',None,None,None,err])
save('circuit_checks','feed_g_L O_A N status JS_raff_mg_L scipy_raff_mg_L max_stage_difference_g_L max_equation_residual_g_L',audit6)
a=result['initial']
save('stage_profile','stage aqueous_in_g_L aqueous_out_g_L organic_in_g_L organic_out_g_L residual_g_L',a['sol']['st'])
save('unit_flow_sizing','quantity value units basis',[
['Aqueous feed',1,'m3/h','chosen normalisation'],['Organic flow',a['org'],'m3/h','O/A 2'],['REE feed',a['ref']['feed'],'kg/h','Table 4'],['REE raffinate',a['ref']['raff'],'kg/h','Table 4'],['REE loaded solvent',a['ref']['loaded'],'kg/h','Table 4'],['REE raffinate simulated',a['sol']['r'],'kg/h','Fig. 8b ideal stages'],['Total mixer working volume',a['total'],'m3','3 contacts 15 min each'],['Per mixer',a['working'],'m3','1 train'],['Total settler active area',a['totalArea'],'m2','assumed flux 4 m3/m2/h'],['Strip contact volume',a['strip'],'m3','30 min at O/A 1'],['Sodium oxalate passing through',a['charge'],'kg/h','gross 0.2 M solution'],['REE oxalate reagent minimum',a['ref']['minimum'],'kg/h Na2C2O4','Table 4 ideal REE stoichiometry only'],['Sesquioxide equivalent',a['ref']['oxide'],'kg/h','quantitative conversion assumed']])
print('Checked',len(audit6),'cases. Largest difference in g/L:',max(r[6] for r in audit6 if r[6]!=None))
