# When does DES recovery pay for itself?

Open **Plant economics** in the [offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html). The panel reads live inputs from **Plant flowsheet**. It compares all three routes even if only one is displayed on the diagram. The older **Liquor economics** panel has a different incoming stream and is independent.

**Use this as a teaching model.** Numerical costs are examples in constant USD. No vendor quotes, site-specific cost estimate or qualified product sale are implied. The only historical default in this panel is 8.51 US cents per kWh, the [US EIA industrial average for 2025](https://www.eia.gov/electricity/annual/table.php?t=epa_02_04.html). Change the tariff and all costs to a consistent local basis before interpreting the comparison.

## Reproduce the decision

Reset the plant and economic panels. The default is 1,000 kg/day, 330 days/year, 15 years and 10% real discount rate. Assume USD 60 per kg of Nd₂O₃ equivalent realised, subject to an illustrative ceiling of 2 g elemental Fe per kg Nd₂O₃ equivalent. The model gives no revenue for Pr, Dy, Fe or other products.

| Result | Direct DES | DES with extraction and stripping | Acid scenario |
| --- | ---: | ---: | ---: |
| Annual Nd₂O₃ equivalent, kg | 67,400 | 63,101 | 63,585 |
| Fe, g/kg equivalent | 1.251 | 0.036 | 1.326 |
| Initial investment, million USD | 1.935 | 2.182 | 1.481 |
| Annual operating cost, million USD | 3.352 | 3.940 | 2.679 |
| Break-even realised price, USD/kg equivalent | 53.51 | 66.99 | 45.19 |
| NPV, million USD | 3.327 | −3.357 | 7.162 |
| IRR | 35.38% | Undefined | 76.72% |
| Simple payback, years | 2.80 | No payback | 1.30 |

The direct route spends about USD 1.082 million/year replacing DES in this example. At 95% clarified-solvent return it clears the hypothetical selling price but still costs more per equivalent kg than the acid case. Increasing return to 98.58% reaches the acid MSP under fixed yields. This change may require extra purification equipment and energy, both omitted from the threshold calculation.

**Try two changes.** Set the plant return to 99% and compare prices. Restore defaults and reduce the Fe ceiling to 0.1 g/kg. Only the additional separation route passes the Fe test and its base-case NPV is negative. The grid can reject all options. An Fe limit alone cannot demonstrate purity of a mixed product.

## Boundaries and evidence

The [plant model](PLANT.md) uses feed and observed DES leaching values from [Yadav et al.](https://doi.org/10.1016/j.seppur.2025.134176). All routes share the magnet assay, pretreatment, roast gain, liquor recovery, precipitation fractions, oxide capture, calendar and selling basis. The DES routes inherit the selected paired Nd and Fe observations. Optional solvent extraction uses hypothetical crosscurrent distribution coefficients.

[Late-stage iron precipitation in sulfuric acid leaching](https://doi.org/10.1016/j.seppur.2021.119571) is a reason to check iron at the actual sampling time. Laatikainen et al. investigated 0.02–1.0 mol/L sulfuric acid at 80 °C and discuss how roast phases affect dissolution. The comparator here is a hypothetical substitution on the same pretreated feed. Its 90% Nd and 1% Fe transfer, four-hour contact, liquid loading, costs and other acid inputs are assumptions. No claim is made that the paper measured these values together.

The acid calculation replaces DES with once-through prepared solution. It removes DES preparation and regeneration heat and uses a separate liquid heat capacity, slurry density and conditioning cost. The solution price includes preparation. No stoichiometric acid or base demand is inferred. Require titration, impurity data, compatible equipment and a measured treatment train for the real comparison.

## Cost model

[Editable cost inputs](lab/finance_inputs.csv) · [Plant assumptions](lab/plant_inputs.csv) · [Model code](lab/finance17.js) · [18 default capacity cases](lab/finance_grid.csv)

For each equipment item, multiply its illustrative installed reference cost by the unit count and by (size / reference size) raised to the scale exponent. Sizes come from the daily balance. The leach vessel uses the complete-batch schedule. Each extraction stage sees clarified carrier plus its fresh organic portion. Each strip stage sees the combined organic plus its fresh strip portion. Add the site and contingency percentage to equipment cost. Add one batch of circulating DES and organic as initial inventory at year zero. Make-up purchases replace ongoing losses. No terminal value is credited.

Annual variable costs equal operating days times the sum of feed, 50% caustic, fresh DES or acid solution, acid conditioning, organic replacement, strip carrier, oxalic acid, heat input, electricity and waste handling. The waste fee applies to pretreatment rejects, spent caustic, cake, purges, mother liquor and dust. It excludes calcination gas and product. Fixed overhead and maintenance on installed equipment including site costs are added annually. These lumped charges require site-specific revisions.

## Cash flow and constraints

Let I be initial investment, O annual operating cost, Q annual kg of Nd₂O₃ equivalent, P realised price, r real discount rate and N project life in whole years. Define A as the sum of (1+r) raised to −t for t from 1 to N. At zero discount A equals N.

- NPV = (PQ − O)A − I.
- MSP = (O + I/A)/Q. This is the price at zero NPV, following the [discounted cash-flow principle](https://www.nrel.gov/docs/fy14osti/62368.pdf).
- IRR solves NPV = 0 by bisection for a positive initial investment and positive annual cash inflow. Negative IRRs are allowed. Nonpositive annual cash or zero initial cost gives no unique conventional IRR here.
- Simple payback = I/(PQ − O) when cash is positive and repayment occurs within the project life.

The model excludes debt, tax, depreciation benefits, escalation, ramp-up, replacement capital, additional working capital and decommissioning. Annual performance is constant. Prices must reflect actual buyer terms. The Fe threshold is a screening constraint. Ineligible cases retain conditional economics for inspection.

## Return threshold and scale

At fixed throughput, each additional kg of returned DES avoids a kg of make-up, its preparation heat and a kg of waste. The model holds regeneration duty per kg clarified and all yields fixed. NPV and MSP are therefore linear in the clarified return fraction. Interpolate between 0% and 100%, testing both ends before solving. Report the minimum return meeting zero NPV and the minimum matching acid MSP separately. The latter is disabled if the acid case fails screening. Thresholds displayed in the app round upward. A displayed 100% return still leaves cake losses.

At 95% clarified return and 98% filtration, the net fraction returned is 93.1%. The default direct route requires at least 92.22% clarified return for nonnegative NPV and 98.58% for acid price parity. The extraction route requires 97.82% for nonnegative NPV and cannot reach acid parity at fixed inputs.

The screen compares 0.5, 0.75, 1, 1.25, 1.5 and 2 times selected feed for each route. It maximises positive NPV among cases within the feed, iron and investment ceilings. A maximum at the edge only identifies the best tested case. Equipment scaling, unit costs, capacity and yields require independent validation outside the original case.

## Verification

Run `python reproduce.py` from the repository root. [Python checks](lab/verify_finance17.py) sum discrete discounted cash flows and independently calculate throughput, stage transfer, IRR residuals, payback, eligibility and the marginal value of solvent return. They cover 46 scenario sets including zero discount, zero yield, insufficient time, no solvent cost and binding constraints. The browser simulation tests input propagation, empty fields, reset and export. These checks verify arithmetic. They cannot validate hypothetical commercial inputs.
