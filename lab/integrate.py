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
