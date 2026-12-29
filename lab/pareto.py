# Independent enumeration on integer units of 0.0001 percentage point.
limits9=[300,300,100,10000]
units9=['°C','°C','h','°C']
matrix9=[]
form9=[]
for g,series in enumerate(groups):
    body=''
    for i,(_,_,name,t,*_) in enumerate(series):
        title=f'{name} · {t} {units9[g]}'
        body+='<tr><td>'+title+'</td>'+''.join(f'<td><input type="number" step="any" min="0" aria-label="{title} {key}" id="p9_{g}_{i}_{k}" placeholder="Unknown"></td>' for k,key in enumerate(['solvent','USD','CO2e']))+'</tr>'
    form9.append(f'<div class="scroll" id="form9{g}" hidden><table><tr><th>Condition</th><th>Fresh DES kg</th><th>Cost USD</th><th>Climate kg CO₂e</th></tr>{body}</table></div>')
    for mode in range(3):
        for setting in [0,1]:
            choices=[]
            for r in series:
                nd,fe,h=[round(x*10000) for x in r[4:]]
                if mode:
                    nd-=500 if g==3 else 50
                    fe+=h
                if mode==2 and g==3 and r[2]=='EG:MA':
                    nd=min(nd,972250)
                    fe=max(fe,11250)
                choices.append((-nd,fe,r[3] if setting else 0))
            for i,a in enumerate(choices):
                valid=a[1]<=limits9[g]
                dom=[j+1 for j,b in enumerate(choices) if a!=b and all(x<=y for x,y in zip(b,a))] if valid else []
                matrix9.append([g+1,i+1,*series[i][:6],['printed','rounding','envelope'][mode],setting,limits9[g]/10000,-a[0]/10000,a[1]/10000,'excluded' if not valid else 'dominated' if dom else 'frontier','|'.join(map(str,dom))])
values['FORM9']=''.join(form9)
save('pareto_audit','series row source locator solvent setting Nd_pct Fe_pct mode minimise_setting Fe_cap_pct Nd_screen_pct Fe_screen_pct status dominator_rows',matrix9)
