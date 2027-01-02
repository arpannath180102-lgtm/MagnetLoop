"""Assemble the guide with the same records used for downloadable CSV tables."""
import review
stats11,h11=review.run()
def numeric11(name,skip):
    return [[v if i<skip else float(v) for i,v in enumerate(row.values())] for row in review.read(name)]
m11=numeric11('filter_metals_2026',1)
c11=numeric11('filter_cycles_2026',0)
options11=lambda items: ''.join('<option>'+str(r[0])+'</option>' for r in items)
values.update(dict(REVIEW11=json.dumps([h11,m11,c11]),OPTIONS11=options11(m11),CYCLES11=options11(c11),
  METALS11=table('Metal|Extraction %|Overall stripping %|Raffinate g|Left in organic g|Strip liquor g',[[*r[:3],*[round(x,4) for x in r[3:]]] for r in h11]),
  ASSAY11=table('Element|Feed wt%|±|Precipitated %|±',m11),
  CAPACITY11=table('Ending cycle|Adsorbed mg/g|SD|Desorbed mg/g|SD',c11),
  STATS11=table('Metal|Reported R²|Refit R²|Reported pure error|Rebuilt pure error|Holdout MAE (pp)|Decision',stats11),
  RUNS11=table('Run|Amplitude %|Pulp %|Acid M|Minutes|Pr %|Dy %',numeric11('ultrasound_2026',0))))
out=out.replace('<section id="opt">',Path('guide.in').read_text()+'<section id="opt">').replace('</script>',"\n"+Path('guide.js').read_text()+'</script>')

pixels=review.read('reuse_pixels')
points=[[int(r['E_y']),int(r['S_y'])] for r in pixels]
values['PTS12']=json.dumps(points)
values['CYC12']=table('Use|Extraction %|Stripping %',[[i+1,round(100*(596-y)/467,1),round(100*(596-z)/514,1)] for i,(y,z) in enumerate(points)])
out=out.replace('<section id="recent">',Path('reuse.in').read_text()+'<section id="recent">').replace('</script>',"\n"+Path('reuse.js').read_text()+Path('reuse-ui.js').read_text()+'</script>')

riskinputs=review.read('risk_inputs')
values['PARAM13']=json.dumps([[r['name'],r['unit'],float(r['low']),float(r['high'])] for r in riskinputs])
values['RANGES13']=''.join('<div class="grid">'+''.join(
    f'<label>{r["name"]} ({r["unit"]}) · {side}<input type="number" step="any" id="{side}13{i}"></label>'
    for side in ('low','high'))+'</div>' for i,r in enumerate(riskinputs))
out=out.replace('<section id="recent">',Path('risk.in').read_text()+'<section id="recent">').replace('</script>',"\n"+Path('risk.js').read_text()+Path('risk-ui.js').read_text()+'</script>')

import sle14
local14=sle14.build14(binary)
for pair14,g14 in zip(binary,local14):
    for model14 in g14['models']:
        model14['curve']=[pair14['tm'][0]]+[round(max(sle14.branches(pair14,i/500,model14['name'],model14['p'])),6) for i in range(1,500)]+[pair14['tm'][1]]
values['LOCAL14']=json.dumps(local14)
out=out.replace('<section id="binary">',Path('local.in').read_text()+'<section id="binary">').replace('</script>',"\n"+Path('local.js').read_text()+'</script>')

from reactor15 import build15
values['RX15']=json.dumps(build15())
out=out.replace('<section id="rates">',Path('reactor.in').read_text()+'<section id="rates">').replace('</script>',"\n"+Path('reactor.js').read_text()+'</script>')

params16=review.read('plant_inputs')
values['SPEC16']=json.dumps([[r['key'],r['label'],float(r['default']),float(r['min']),float(r['max'])] for r in params16])
heads16={'Basis':'Feed, roast and DES circulation','Recovery':'Precipitation and collection','Separation':'Optional extraction and stripping assumptions','Capacity':'Operating schedule and vessel','Utilities':'Heat and electricity assumptions'}
forms16=[]
for group16,title16 in heads16.items():
    attr16=' open' if group16=='Basis' else ' id="sx16"' if group16=='Separation' else ''
    forms16.append(f'<details{attr16}><summary>{title16}</summary><div class="grid">')
    for r16 in params16:
        if r16['group']==group16:
            forms16.append('<label>{label}<input type="number" step="any" id="p16{key}" min="{min}" max="{max}"></label>'.format(**r16))
    forms16.append('</div></details>')
labels16=['Magnet','Digest and roast','Blend DES','Leach','Separate solids','Extract','Strip','Precipitate','Calcine','Regenerate']
values['LABELS16']=json.dumps(labels16)
values['FIELDS16']=''.join(forms16)
out=out.replace('<section id="path">',Path('plant.in').read_text()+'<section id="path">').replace('</script>',"\n"+Path('plant16.js').read_text()+Path('plant-ui.js').read_text()+'</script>')
pos16=[(40,126),(260,126),(475,12),(480,126),(700,126),(700,260),(480,260),(260,260),(40,260),(695,12)]
values['STEPS16']='''<svg viewBox="0 0 910 380" aria-label="Magnet to oxide flowsheet with solvent regeneration">
<defs><marker id="arr16" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#296659"/></marker></defs>
<g fill="none" stroke="#296659" stroke-width="2.5" marker-end="url(#arr16)">
<path d="M210 160H258"/><path d="M430 160H478"/><path d="M650 160H698"/><path d="M785 194V258"/>
<path d="M700 294H652"/><path d="M480 294H432"/><path d="M260 294H212"/>
<path d="M560 80V124"/><path d="M695 46H647"/><path d="M295 46H473"/>
<path d="M785 194V218H896"/><path d="M125 328V357H250"/>
<g id="loop16" stroke-dasharray="5 4" marker-end="url(#arr16)"></g></g>
<g font-size="14" fill="#213f45"><text x="200" y="40">Fresh DES</text><text x="805" y="211">Cake</text><text x="260" y="362">Oxide equivalents</text><text x="40" y="110">Dashed line · DES recovery</text></g>''' + ''.join(f'<foreignObject x="{x}" y="{y}" width="170" height="68"><button xmlns="http://www.w3.org/1999/xhtml" id="node16{i}">{labels16[i]}</button></foreignObject>' for i,(x,y) in enumerate(pos16))+'</svg>'

params17=review.read('finance_inputs')
values['SPEC17']=json.dumps([[r['key'],r['label'],float(r['default']),float(r['min']),float(r['max'])] for r in params17])
forms17=[]
for group17,title17 in [('Basis','Decision limits and project assumptions'),('Prices','Operating costs in constant USD'),('Acid','Acid comparator assumptions'),('Capital','Installed equipment at reference size in USD')]:
    forms17.append('<details'+(' open' if group17=='Basis' else '')+'><summary>'+title17+'</summary><div class="grid">')
    for r17 in params17:
        if r17['group']==group17:
            forms17.append('<label>{label}<input type="number" step="any" id="f17{key}" min="{min}" max="{max}"></label>'.format(**r17))
    forms17.append('</div></details>')
values['FORM17']=''.join(forms17)
out=out.replace('<section id="path">',Path('finance.in').read_text()+'<section id="path">').replace('</script>',"\n"+Path('finance17.js').read_text()+Path('finance-ui.js').read_text()+'</script>')

params18=review.read('environment_inputs')
values['SPEC18']=json.dumps([[r['key'],r['label'],float(r['default']),float(r['max'])] for r in params18])
for group18 in ('Supply','Water'):
    values[group18.upper()+'18']=''.join('<label>{label}<input type="number" step="any" id="e18{key}" min="{min}" max="{max}"></label>'.format(**r) for r in params18 if r['group']==group18)
out=out.replace('<section id="path">',Path('environment.in').read_text()+'<section id="path">').replace('</script>',"\n"+Path('environment18.js').read_text()+Path('environment-ui.js').read_text()+'</script>')

from stress19 import run19
values['RUNS19']=json.dumps(run19())
values['ACID19']=json.dumps([list(r.values())[1:] for r in review.read('hcl19')])
values['BOUND19']=json.dumps([list(r.values()) for r in review.read('retained19')])
values['RANGES19']=json.dumps([[next(v['label'] for v in review.read(r['block']+'_inputs') if v['key']==r['key']),r['low'],r['high']] for r in review.read('ranges19')])
out=out.replace('<section id="path">',Path('validation.in').read_text()+'<section id="path">').replace('</script>',"\n"+Path('validation-ui.js').read_text()+'</script>')
