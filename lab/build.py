from data import *
import json,html
from itertools import groupby
def pareto(tab,i,j):
    return [a for a in tab if not any(b[i]>=a[i] and b[j]<=a[j] and (b[i]>a[i] or b[j]<a[j]) for b in tab)]
groups=[list(gr) for key,gr in groupby(rows,lambda r:r[1])]
fronts=[pareto(t,4,5) for t in groups]
assert len(fronts[0])==5
assert len({p['DOI'] for p in papers})==36
assert all(x[0] in [p['ID'] for p in papers] for data in [rows,assays,props,heo,balance,extra] for x in data)
assert [round(sum(float(x[i]) for x in assays if x[i]!='ND'),2)for i in (3,5)]==[97.85,98.11]
save('frontiers','source locator solvent setting Nd_pct Fe_pct Fe_half_last_digit_pp on_frontier',[[*x,x in fr]for tab,fr in zip(groups,fronts)for x in tab])
audit=[]
for _,_,el,feed,raff,org in balance:
    audit.append([el,feed,raff,org,round(100*(1-raff/feed),5),round(100*(raff+2*org)/feed,5)])
assert all(abs(a[-1]-100)<.14 for a in audit)
save('phase_check','element A0_mg_L A1_mg_L O1_mg_L depletion_pct closure_pct',audit)
check=[]
for _,_,el,a,b,c,d,e,f,g in heo:
    h=(a*b+c*d)/100
    check.append([el,round(h,6),e,f,round(100*a*b/(a*b+c*d),5),g])
assert abs(check[0][1]-18.86)<.001 and abs(check[1][1]-14.633955)<1e-8
save('solid_check','element reconstructed_pct printed_calc_pct measured_pct reconstructed_solution_share_pct printed_solution_share_pct',check)
prfront=pareto([[x[2],x[3],-float(x[5]),float(x[7])] for x in props],2,3)
def table(head,values):
    return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+x+'</th>' for x in head.split('|'))+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+html.escape(str(y))+'</td>' for y in x)+'</tr>' for x in values)+'</tbody></table></div>'
values={'GROUPS':json.dumps(groups),'FRONTS':json.dumps(fronts),'PAPERS':json.dumps(papers,ensure_ascii=False),'ASSAYS':table('Element|M1 wt%|±|M2 wt%|±',[r[2:]for r in assays]),'BALANCE':table('Element|Feed|Raffinate|Loaded|Depletion %|Closure %',audit),'CHECK':table('Element|Rebuilt wt%|Printed calc. wt%|Measured wt%|Rebuilt to solution %|Printed to solution %',check),'PROPS':table('Formulation|Mole ratio|Density g/cm³|Viscosity mPa·s|Water wt%|TOC mg/L',[r[2:] for r in props]),'OTHER':table('Study|Location|Measurement|Value|Unit|Context',extra)}
from models import series,ratios,thermo,bounds
values.update({k:json.dumps(v) for k,v in dict(SERIES=series,RATIOS=ratios,THERMO=thermo,BOUNDS=bounds).items()})
out=Path('index.in').read_text().replace('<section id="screen">',Path('analysis.in').read_text()+'<section id="screen">').replace('</script>',Path('analysis.js').read_text()+'</script>')
from nonideal import binary
values['BINARY']=json.dumps(binary)
out=out.replace('<section id="rates">',Path('binary.in').read_text()+'<section id="rates">').replace('</script>',Path('binary.js').read_text()+'</script>')
import learn
values.update(ML=json.dumps({k:getattr(learn,k) for k in ['answers','algos','comparisons','summary','selections']},ensure_ascii=False),FEATURES=table('Formulation|Polyol mol/L|Acid mol/L',[[k,*v]for k,v in learn.features.items()]),HEO=table('Location|Solvent|Feed|Nd %|Fe %',[[v if v is not None else '—' for v in row[1:]]for row in learn.phase_data]),YADAV=table('Panel|Setting|Nd %|Fe %',[row[1:] for row in learn.panels]))
out=out.replace('<section id="binary">',Path('benchmark.in').read_text()+'<section id="binary">').replace('</script>',Path('benchmark.js').read_text()+'</script>')
values['U05']=json.dumps([row[2:] for row in balance])
out=out.replace('<section id="benchmark">',Path('flowsheet.in').read_text()+'<section id="benchmark">').replace('</script>',Path('process.js').read_text()+Path('flow-ui.js').read_text()+'</script>')
import subprocess
markets=[{k:float(v) for k,v in row.items()} for row in csv.DictReader(Path('markets.csv').read_text().splitlines())]
values['MARKETS']=json.dumps(markets)
js7=Path('economic.js').read_text()
spec=json.loads(subprocess.check_output(['node','-e',js7.replace('@@MARKETS@@','[]')+';console.log(JSON.stringify(spec7))']))
def input7(row):
    id,label,initial,low,high=row
    return f'<label>{label}<input id="{id}" type="number" min="{low}" max="{high}" step="any" placeholder="Unknown"></label>'
values['SALES7']=''.join(map(input7,spec[:3]))
values['COST7']=''.join(map(input7,spec[3:]))
out=out.replace('<section id="flowsheet">',Path('economic.in').read_text()+'<section id="flowsheet">').replace('</script>',js7+Path('economic-ui.js').read_text()+'</script>')
exec(Path("impact.py").read_text())
out=out.replace('<section id="tea">',Path("impact.in").read_text()+'<section id="tea">').replace('</script>',"\n"+Path("impact.js").read_text()+'</script>')
exec(Path("pareto.py").read_text())
out=out.replace('<section id="lca">',Path("pareto.in").read_text()+'<section id="lca">').replace('</script>',"\n"+Path("pareto.js").read_text()+'</script>')
exec(Path("integrate.py").read_text())
for key,v in values.items():
    out=out.replace('@@'+key+'@@',v)
assert '@@' not in out
Path('../docs/index.html').write_text(out)
