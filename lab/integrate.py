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
