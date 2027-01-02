import csv
from pathlib import Path
def save(name,header,rows):
    with open(name+'.csv','w',newline='',encoding='utf-8-sig') as f:
        w=csv.writer(f)
        w.writerow(header.split())
        for r in rows:
            assert len(r)==len(header.split()),r
            w.writerow(r)
papers=list(csv.DictReader(Path('studies.psv').read_text().splitlines(),delimiter='|'))
access={
'W05':'Full text checked. Single-material tests separated from mixed-feed tests. No supplementary dataset used.',
'U01':'ESI read • Table S1. The caption says three magnets but the table shows two columns.',
'U02':'Authors state no data used. Article values only.',
'U03':'Appendix A linked. File unavailable here. Check supplemental composition before reuse.',
'U04':'Appendix A, Table S1 named in article. Full process balance unavailable. Main Table 7 checked independently.',
'U05':'Appendix A referenced. File unavailable here. Used main Tables 2 and 4.',
'U06':'Appendix A referenced. Fig. S7 unavailable. Raw data on request. One duplicate PDF excluded.',
'U07':'Publisher lists 157 kB ESI. Linked PDF returned 404. Main text only.',
'U08':'Data on request. Tables 1–6 available in article.',
'U09':'Data on request. Article values and approximate Fig. 7a readings.',
'U10':'ACS supporting file cited. Tables S4 and S6 unavailable here. Main article only.',
'S01':'ESI read • Fig. S9 includes flow and volume. No peak areas inferred.',
'S03':'ESI read • Tables S6 and S7. Temperature and activity entries transcribed.',
'S02':'ESI read • FTIR and NMR figure captions. Qualitative evidence.'}
notes11={r['ID']:r for r in csv.DictReader(Path('audit_notes.psv').read_text().splitlines(),delimiter='|')}
assert set(notes11)=={r['ID'] for r in papers}
access.update({'R04':'ESI checked, Tables S2–S5 and S7. Selected results in the filter module.', 'R05':'Accessible article table text. No independent raw workbook. Pr refit unresolved.', 'R08':'Main article inventory and impacts. S1 and S2 require further checking.'})
access['K01']='Published tables 6 and 7. Raw replicate data were not used.'
access['L01']='Main paper Table 4 checked. No supplier-specific measurements.'
access.update(V01='Main article section 3.3. Selected HCl results.',V02='Publisher abstract only. No magnet yield transferred.')
for p in papers:
    check11=notes11[p['ID']]
    p['Level']=check11['level']
    p['Check']=check11['check']
    i=p['ID']
    p['Access']=access.get(i,'Online record only. No separate supporting dataset verified.')
    d=p['DOI'].split('/')[1].lower()
    p['Supplement']=f'https://www.rsc.org/suppdata/{d[:2]}/{d[2:4]}/{d}/{d}1.pdf' if i in ('U01','S01','S02','S03','R04') else ''
save('sources',' '.join(papers[0]),[list(p.values()) for p in papers])
rows=[]
for name,nd,fe in [('EG:MA',[16.83,17.89,18.26],[.05,.04,.06]),('EG:CA',[2.67,4.19,8.18],[.91,.83,1.09]),('EG:MAL',[13.79,15.57,17.02],[.15,.11,.12]),('PRO:MA',[9.22,11.41,16.04],[.03,.02,.03]),('GLY:MA',[8.26,8.95,12.93],[.02,.02,.03]),('GLY:MAL',[5.68,8.96,9.30],[.01,.02,.09])]:
    rows.extend([['U08','Table 5',name,t,n,f,.005] for t,n,f in zip([70,80,90],nd,fe)])
rows.extend([['U08','Table 2','EG:MA',t,n,f,.005] for t,n,f in [(800,17.89,.04),(900,25.55,.02),(1000,28.07,.01)]])
rows.extend([['U08','Table 3','EG:MA',t,n,f,.0005] for t,n,f in [(8,24.65,.022),(10,28.07,.009),(12,28.09,.008)]])
rows.extend([['U04','Fig. 13 text',s,70,n,f,h] for s,n,f,h in [('CC:LAC',94.6,7.2,.05),('GUC:LAC',97.2,12.1,.05),('EG:MA',97.3,.84,.005)]])
save('screens','source locator solvent setting Nd_pct Fe_pct Fe_half_last_digit_pp',rows)
assays=[]
for line in """Fe 58.52 6.22 56.62 5.67
Nd 22.96 3.45 21.38 4.96
Co 2.66 0.10 2.76 0.17
Dy 5.06 0.56 0.26 0.05
B 1.26 0.09 1.30 0.08
Nb ND NA 0.09 0.04
Gd 1.86 0.19 5.5 0.9
Al 1.39 0.05 4.00 0.23
Pr 3.87 0.07 5.47 0.28
Si 0.05 0.01 0.10 0.05
Cu ND NA 0.10 0.06
Ni ND NA 0.44 0.09
Ga 0.22 0.03 0.09 0.01""".splitlines():
    assays.append(['U01','ESI Table S1',*line.split()])
save('magnets','source locator element M1_wt_pct M1_plus_minus M2_wt_pct M2_plus_minus',assays)
balance=[['U05','Table 4',*r] for r in [('Fe',14484,14218,133),('Nd',2443,22,1211),('Dy',1181,1,590),('Pr',766,11,378),('Co',499,499,0)]]
save('extraction','source locator element feed_mg_L raffinate_mg_L loaded_mg_L',balance)
heo=[['U04','Table 7','Nd',33,55.57,67,.78,18.86,19.51,97.23],['U04','Table 7','Fe',33,.0035,67,21.84,43.53,47.86,1.12]]
save('closure','source locator metal solution_yield_pct solution_grade_pct residue_yield_pct residue_grade_pct calculated_grade_pct measured_grade_pct solution_distribution_pct',heo)
props=[['U05','Table 2',*s.split()] for s in """DA:T 2:1 .85 30.3 2.93 50.07
LA:T 2:1 .85 36.77 2.56 35.39
MA:T 2:1 .85 39.67 2.44 2.76
DA:LA:T 1:1:1 .842 32.62 2.01 84.98
DA:MA:T 1:1:1 .846 35.98 2.47 38.11
DA:MA:T 9:1:5 .852 30.91 2.83 66.29
DA:MA:T 7:3:5 .853 31.81 2.05 51.85
DA:MA:T 3:7:5 .85 34.38 2.46 53.45
DA:MA:T 1:9:5 .85 38.46 2.35 14.13
DA:MA:T 5:5:3 .846 28.47 2.31 46.84
DA:MA:T 5:5:4 .85 29.15 2.14 45.84
DA:MA:T 5:5:6 .853 33.92 2.72 53.88
DA:MA:T 5:5:7 .855 35.16 2.65 51.95""".splitlines()]
save('properties','source locator components ratio density_g_cm3 viscosity_mPa_s water_wt_pct TOC_mg_L',props)
extra=[s.split('|') for s in """U02|Conclusion|Nd maximum leaching|97|%|Neodymium-ferrite designation
U03|Abstract|Nd leaching|95.5|%|80 °C, 6 h, 1:20
U03|Abstract|Pr leaching|92|%|Conclusion conflicts
U03|Abstract|Fe leaching|1.1|%|Same abstract conditions
U03|Fig. 4 discussion|Nd leaching at 4 h|91.8|%|Time series
U03|Fig. 4 discussion|Nd leaching at 6 h|95.4|%|Time series
U04|Fig. 10 text|Nd leaching|96.5|%|Digestion alone, EG–MA
U04|Fig. 10 text|Fe leaching|1.69|%|Digestion alone, EG–MA
U04|Fig. 14 text|Cycle 3 Nd leaching|82|%|Standard oxalate
U04|Fig. 14 text|Cycle 2 Nd leaching|52.8|%|1.5 times stoichiometric oxalate
U06|Fig. 11b|Approximate Nd extraction|80|%|Real nitrate liquor, 10 min
U06|Fig. 11b|Approximate Dy extraction|94|%|Real nitrate liquor, 10 min
U06|Fig. 11b|Approximate Pr extraction|75|%|Real nitrate liquor, 10 min
U06|Fig. 11b|Approximate Fe extraction|3|%|Real nitrate liquor, 10 min
U07|Fig. 6 discussion|Nd dissolution|95.5|%|Model oxides in aqueous acetic acid
U07|Fig. 6 discussion|Reported separation factor|4223|ratio|Model oxides
U08|Section 3.6|Reported overall Nd recovery|85.27|%|Enrichment inventory unresolved
U08|Table 6|Nd₂O₃ fraction|92.58|wt%|Calcined product
U08|Conclusion|Extraction|99.35|%|After enrichment
U08|Conclusion|Reverse extraction|98.32|%|After extraction
U09|pp. 4–7|Nd extraction|99.6|%|Selected system
U09|pp. 4–7|Nd stripping|77.2|%|Selected system
U10|pp. 6–7|Nd overall recovery|83.1|%|Magnet route
U10|pp. 6–7|Nd purity|99.56|%|ICP basis
W13|Abstract|Nd leaching|97.81|%|Oxalate process
W13|Abstract|Fe leaching|99.23|%|Oxalate process
S01|ESI Fig. S9|Load|10|mL|0.1 mL/min
S01|ESI Fig. S9|Elution II|10|mL|0.5 mL/min
S01|ESI Fig. S9|Elution III|20|mL|0.5 mL/min
S01|ESI Fig. S9|Elution IV|30|mL|0.5 mL/min""".splitlines()]
save('endpoints','source locator metric value unit scope',extra)
