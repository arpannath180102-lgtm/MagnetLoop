# When does a DES route meet both cost and climate targets?

Open **Plant footprint** in the [offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html). Reset the plant, economic and footprint panels. Change choline chloride production to the choline hydroxide route. Then change clarified DES return to 99.5% in **Plant flowsheet**. Watch the cost and climate comparisons update together.

## Interpretation first

This is a partial cradle-to-gate screen for a discarded magnet under a cut-off allocation. The functional unit is one kilogram of collected Nd₂O₃ equivalent. The boundary starts at scrap collection and includes selected upstream inputs, plant operations, calcination carbon and waste treatment. Prior magnet manufacture has zero assigned burden. All included burdens go to Nd. There is no credit for other elements, avoided mining, or downstream recycling. Product equivalence and saleability still need assays.

The two published choline chloride factors are specific to their reported production processes. The grid factors represent generation CO₂, omitting other grid gases and upstream burdens. The remaining emission factors and wash assumptions are illustrative. Consequently, the results are conditional and unsuitable for a verified product footprint or commercial sustainability claim.

## Compare like operating cases

The example uses 1,000 kg/day of feed, 95% regeneration of clarified DES, 98% liquor recovery and the Indian generation factor. The DES routes use six hours. The acid scenario uses four. The same feed, Fe ceiling and economic assumptions apply. [Plant basis](PLANT.md) · [Cost model](ECONOMICS.md)

| Route | MSP USD/kg equivalent | Climate with NaOH-based ChCl | Climate with Ch-OH-based ChCl | Fresh wash L/day | Net wash consumption L/day |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct DES | 53.51 | 72.94 | 66.40 | 2,500 | 250 |
| DES with extraction and stripping | 66.99 | 86.74 | 79.75 | 3,500 | 350 |
| Sulfuric acid scenario | 45.19 | 53.38 | 53.38 | 3,000 | 300 |

Climate columns are kg CO₂e per kg Nd₂O₃ equivalent. Switching the assumed ChCl production pathway changes only its production factor. Adjust fresh DES price in **Plant economics** separately if the supplier price changes. The acid scenario does not use ChCl. Its performance, reagent loading and conditioning burden need confirmation on the same feed.

**Direct DES with the lower ChCl factor** needs 92.22% clarified return for nonnegative NPV, 98.58% to match the acid minimum selling price and 99.47% to match its climate intensity. All three conditions hold at the highest threshold. With the higher ChCl factor, even 100% clarified return misses climate parity. These are mathematical thresholds at constant yields and regeneration energy per kg treated. They do not establish that those return rates are attainable.

**What to measure first.** The reference digestion uses ten kg of 50% caustic solution per kg magnet, treated as once-through. At the assumed 0.70 kg CO₂e/kg solution this contributes 34.27 of 72.94 kg CO₂e/kg equivalent in the direct case. Measure net caustic purchases, solution strength, purge and recovery energy. Establish supplier factors for malonic acid and prepared acid, and measure wash and neutralisation demand. Test whether solvent composition and metal recovery remain stable near the threshold.

## Sources and factors

- [Escribà-Gelonch et al., RSC Sustainability (2026), Table 4](https://doi.org/10.1039/D5SU00480B) reports 3.60 and 2.18 kg CO₂e per kg choline chloride for NaOH and choline hydroxide production routes respectively. The same table shows higher freshwater eutrophication for the latter. Climate alone cannot establish overall environmental superiority. These factors apply to ChCl manufacture only. The NaOH used to produce ChCl is separate from the plant digestion solution.
- [Central Electricity Authority, India, Table S](https://cea.nic.in/api/cdm-report-version/view-pdf/en/78) gives 0.710 t CO₂/MWh for FY 2024–25, numerically equal to 0.710 kg CO₂/kWh.
- [US EPA eGRID 2023 summary, national rate](https://www.epa.gov/system/files/documents/2025-06/summary_tables_rev2.pdf) gives 767.2 lb CO₂/MWh. Multiply by 0.45359237 and divide by 1,000 for approximately 0.348 kg CO₂/kWh. The two years differ. Only site electricity is varied. This is a sensitivity test, not a comparison of national supply chains.

## Reconstruct the ledger

1. Compute daily element flows with the [plant model](lab/plant16.js) and use the [economic model](lab/finance17.js) for the same case, including the once-through acid substitution. Reject zero output and schedules without a complete batch.
2. Charge new solvent production for daily make-up plus one initial batch divided by operating days over the project life. Split dry equimolar DES by mass using 139.62/243.68 choline chloride and 104.06/243.68 malonic acid. Returned solvent incurs regeneration heat without a second manufacturing charge. The initial carrier allocation covers manufacture only.
3. Use heat supplied before delivery losses and site electricity separately. Include direct calciner CO₂ from the complete oxalate oxidation assumption. Chemical production factors must exclude on-site use and end-of-life oxidation to avoid double counting.
4. Count pretreatment rejects, wet cake and oxide dust as solid treatment. Count spent alkali, DES or acid purge, residual organic and mother liquor as liquid treatment. The liquid total excludes separately treated wash discharge. No neutralisation stoichiometry is inferred.
5. Gross wash equals kg feed times the route demand. Fresh withdrawal equals gross wash times one minus the reuse fraction. Net wash consumption equals fresh withdrawal times the consumption fraction. Treat the remainder as discharge. Water in supplied solutions, utility cooling, upstream water and location-dependent scarcity are outside this balance. The wash scenario does not alter plant mass or financial inputs.
6. Multiply each daily quantity by its factor, sum and divide by daily Nd₂O₃ equivalent. Annual tonnes equal daily kg CO₂e times operating days divided by 1,000. Electricity and calcination CO₂ enter the screen at unit climate weight.

[Editable assumptions](lab/environment_inputs.csv) · [96 inventory rows for the two production pathways](lab/environment_ledger.csv) · [Default trade-offs](lab/environment_frontier.csv)

## Threshold and ranking calculations

At fixed filtration and yield, the DES make-up requirement varies linearly with clarified return. Each extra kg recovered avoids upstream blend production, preparation heat and liquid treatment. Fixed regeneration duty is charged on all clarified carrier. If duty or purity changes with return, these thresholds must be recalculated with a different model.

Evaluate both endpoints, 0% and 100% return. For a decreasing metric with endpoint values L and H and target T, the required percentage is 100 × (L − T)/(L − H). If the lower-return endpoint already satisfies the target, return zero. If full return fails, flag the target as unattainable. Apply this separately to climate intensity, acid MSP and the realised selling price. The joint result takes the largest feasible threshold. Round displayed thresholds upward. Exclude comparisons where either route fails the economic screen.

The two-objective frontier scans ten DES cases at the five U03 times plus one acid scenario. It minimises MSP and climate intensity among cases that meet feed, Fe, schedule and investment constraints. A negative NPV is shown separately. The default acid case dominates the other ten under the illustrative inputs. Changing input factors or product requirements can reverse this result.

## Verification

Run `python reproduce.py` from the project root. [Python verification](lab/verify_environment18.py) checks carrier charges, water balances, calciner stoichiometry, contributions, grid substitution and dominance. It reconstructs the return thresholds from marginal savings independently of the endpoint interpolation. The numerical checks span 61 sets of assumptions and 627 cases with valid output. Shared input errors and unmeasured process assumptions remain possible. Infrastructure, transport beyond the delivery allowance, full life-cycle electricity, detailed wastewater chemistry and other environmental impact categories require further work.
