import csv
fields8=[('Electricity','kWh'),('Non-electric heat','MJ'),('HDES replacement','kg'),('Fresh sodium oxalate','kg'),('Fresh water','L'),('Wastewater treated','L'),('Solid residue treated','kg')]
values['FIELDS8']=json.dumps(fields8)
values['FORM8']=''.join(f'<tr><td>{name}</td><td><input type="number" min="0" step="any" id="{key}{i}" placeholder="Unknown" aria-label="{name} quantity"> {"% lost" if i==2 else unit}</td><td><input type="number" min="0" step="any" id="ef8{i}" placeholder="Unknown" aria-label="{name} factor"> /{unit}</td></tr>' for i,(name,unit) in enumerate(fields8) for key in ['act8'])
mass8={'Nd':144.242,'Pr':140.90766,'Dy':162.5}
metal8={e:float(o)*.002 for _,_,e,_,_,o in balance if e in mass8}
mol8=sum(metal8[e]/mass8[e] for e in metal8)
oxide8=sum(metal8.values())+mol8*23.9985
carbon8=3*mol8*44.0095
pawar8=[13.42,8.60,22.37,39.04,.392]
with open('climate_inventory.csv','w',newline='') as file8:
 w8=csv.writer(file8)
 w8.writerow(['source','locator','quantity','value','unit','basis','status'])
 def record8(label,value,unit,status='derived',source='10.1016/j.hydromet.2023.106209',locator='Table 4 and Fig 9',basis='1 m3 delivered leachate at complete conversion'):
  w8.writerow([source,locator,label,value,unit,basis,status])
 for e,x in metal8.items():record8(e,x,'kg loaded')
 record8('Mixed oxide equivalent',oxide8,'kg')
 record8('Oxalate carbon as CO2',carbon8,'kg CO2','complete oxidation scenario')
 record8('CO2 molar mass',44.0095,'kg/kmol','reference','https://webbook.nist.gov/cgi/cbook.cgi?ID=C124389','NIST','CO2')
 record8('Carbon intensity',carbon8/oxide8,'kg CO2/kg oxide equivalent','complete oxidation scenario')
 for name,factor,url,loc in [('India FY24-25',.710,'https://cea.nic.in/api/cdm-report-version/view-pdf/en/78','Table S'),('US 2023',767.2*.45359237/1000,'https://www.epa.gov/system/files/documents/2025-06/summary_tables_rev2.pdf','Table 1')]:
  record8(name,factor,'kg CO2/kWh','converted',url,loc,'grid generation')
  record8(name+' electricity parity',carbon8/oxide8/factor,'kWh/kg oxide equivalent','scenario with Yu Table 4',url,loc,'equal CO2 from electricity and oxalate')
 for name,unit in fields8:record8(name,'',unit,'unknown net input or treatment',locator='data gap')
 def paw8(n,v,u,flag='published model',loc='Table 3',basis='100 kg hydrated sulfate'):
  record8(n,v,u,flag,'10.1016/j.cej.2026.179105',loc,basis)
 for n,v in zip(['Leach','First filtration','Precipitation','Second filtration','Drying'],pawar8):paw8(n+' electricity',v,'kWh')
 paw8('Boiler electricity',649.77,'kg','unit unresolved - excluded')
 paw8('Nonboiler electricity',sum(pawar8),'kWh','derived subtotal')
 for n,v in [('Fresh ethanol solution',73.01),('Recycled ethanol solution',641.28),('Fresh 2M sulfuric acid',268.54),('Recycled 2M sulfuric acid',2358.72)]:paw8(n,v,'kg')
 for n,v in [('Lab 24h',128.0704),('Lab 6h',40.08283),('Pilot without recovery',8.190486),('Pilot with recovery',.963661)]:paw8(n,v,'kg CO2e','published model','Table 6','1 kg hydrated sulfate')
