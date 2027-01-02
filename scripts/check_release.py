"""Check only trusted repository notebooks, using plain Python in cell order."""
from pathlib import Path
import csv, json, re
root=Path(__file__).resolve().parents[1]
html=(root/'docs/index.html').read_text(encoding='utf-8')
ids=re.findall(r' id="([\w-]+)"',html)
assert len(ids)==len(set(ids)) and set(re.findall(r'href="#([\w-]+)"',html))<=set(ids)
assert '@@' not in html and '<script src=' not in html
def records(filename):
    with (root/'lab'/filename).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
sources=records('sources.csv')
assert len(sources)==len({r['DOI'].lower() for r in sources})==38
assert all(r['DOI'].startswith('10.') and r['Locator'] for r in sources)
audit=records('pareto_audit.csv')
assert len(audit)==162 and len(records('screens.csv'))==27
assert all(r['source'] in {s['ID'] for s in sources} for r in audit)
for name in ('selectivity','benchmark'):
    for fmt in ('pdf','svg'):
        assert (root/'docs/figures'/f'{name}.{fmt}').stat().st_size>1000
books=sorted((root/'notebooks').glob('*.ipynb'))
assert len(books)==2
for path in books:
    notebook=json.loads(path.read_text(encoding='utf-8'))
    assert notebook['nbformat']==4
    scope={}
    for cell in notebook['cells']:
        if cell['cell_type']=='code':
            exec(compile(''.join(cell['source']),str(path),'exec'),scope)
print('Notebook calculations, internal navigation, figures and evidence identifiers passed.')
