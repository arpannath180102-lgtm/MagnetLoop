"""Generate vector figures directly from the lab tables."""
import csv
from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.ticker import FixedLocator, FormatStrFormatter
root=Path(__file__).resolve().parents[1]
out=root/'docs/figures'
def data(name):
    with (root/'lab'/name).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
ink,teal,red,grey='#143641','#006c63','#ab461e','#73868a'
plt.rcParams.update({'font.size':10,'font.family':'DejaVu Sans','axes.spines.top':False,
 'axes.spines.right':False,'axes.edgecolor':'#afc0c1','text.color':ink,'axes.labelcolor':ink,
 'xtick.color':ink,'ytick.color':ink,'svg.fonttype':'path','svg.hashsalt':'MagnetLoop','pdf.fonttype':42})
def save(fig,name):
    fig.savefig(out/(name+'.svg'),metadata={'Date':None})
    fig.savefig(out/(name+'.pdf'),metadata={'CreationDate':None})
    plt.close(fig)
rows=[r for r in data('frontiers.csv') if r['locator']=='Table 5']
fig,ax=plt.subplots(figsize=(9,5.3))
fig.subplots_adjust(left=.1,right=.955,bottom=.22,top=.79)
fig.text(.05,.905,'Iron limits change the preferred leach temperature',fontsize=17,weight='bold')
fig.text(.05,.842,'Six solvents at 70, 80 and 90 °C    /    NdFeB carbonylation residue    /    18 reported conditions')
ax.set_xscale('log')
ax.set(xlim=(.007,1.6),ylim=(0,21),xlabel='Fe dissolved (% of initial Fe, log scale)',ylabel='Nd leached (% of initial Nd)')
ax.xaxis.set_major_locator(FixedLocator([.01,.02,.03,.05,.1,.2,.5,1]))
ax.xaxis.set_major_formatter(FormatStrFormatter('%g'))
ax.minorticks_off()
ax.grid(axis='y',color='#e1e9e6')
ax.axvspan(.007,.03,color='#e5f3ed')
ax.axvline(.03,color=red,ls='--',lw=1.4)
for r in rows:
    x,y=float(r['Fe_pct']),float(r['Nd_pct'])
    front=r['on_frontier']=='True'
    ax.scatter(x,y,s=64 if front else 34,c=teal if front else grey,marker='D' if front else 'o',edgecolor='white',lw=.7,zorder=3)
    if y in [11.41,16.04,5.68,18.26]:
        ax.annotate(r['solvent']+' '+r['setting']+' °C',(x,y),xytext=(8,5) if y!=11.41 else (-10,6),ha='right' if y==11.41 else 'left',textcoords='offset points',fontsize=9)
ax.text(.033,1,'0.03% Fe cap',color=red)
fig.text(.05,.055,'Yang et al. (2024), Table 5. Diamonds mark the unconstrained Pareto frontier. Shading marks feasible Fe transfer.',fontsize=9)
save(fig,'selectivity')
fig,axes=plt.subplots(1,2,figsize=(9,4.4))
fig.subplots_adjust(left=.215,right=.92,bottom=.23,top=.70,wspace=.37)
fig.text(.05,.89,'Can the model predict an unseen solvent mixture?',fontsize=17,weight='bold')
fig.text(.05,.805,'Mean absolute error in percentage points    /    Six held-out formulations    /    Lower is better')
for j,(ax,el) in enumerate(zip(axes,['Nd','Fe'])):
    selected=[r for r in data('ml_scores.csv') if r['element']==el and r['test_C']=='70+80+90']
    vals=[float(r['MAE_pp']) for r in selected]
    for i,v in enumerate(vals):
        ax.barh(i,v,color=teal if v==min(vals) else '#a5babb',height=.54)
        ax.text(v+.03*max(vals),i,f'{v:.3f}',va='center')
    ax.set_yticks(range(3),[r['model'] for r in selected] if j==0 else ['']*3)
    ax.set_xlim(0,max(vals)*1.27)
    ax.invert_yaxis()
    ax.set_title(el,loc='left',weight='bold')
fig.text(.05,.055,'Yang et al. (2024), Table 5. Each panel covers 18 held-out predictions. The two panels use different scales.',fontsize=9)
save(fig,'benchmark')
