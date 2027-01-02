# From magnet feed to oxide equivalents

Open **Plant flowsheet** in the [offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html). Select a box to see its inlet, output or loss. Change the contact time and compare both routes at one feed rate. Export the stream ledger to keep the assumptions with the results.

## Which steps have experimental support?

[Yadav et al., Separation and Purification Technology 376, 134176](https://doi.org/10.1016/j.seppur.2025.134176) provide the reference sequence. The model uses one study to avoid silently treating different experiments as consecutive plant operations.

| Source | Used in the model | Engineering interpretation |
| --- | --- | --- |
| Table 1 | 19.5 wt% Nd, 53.2 wt% Fe | Track the other 27.3% as a lump. The seven reported elements total 86.2 wt%. The unreported share stays unassigned. |
| Section 2.3 and Fig. 1 | 50% NaOH solution at 10 kg/kg feed, 150 °C for 30 min, then 450 °C for 3 h | Charge basis only. Retention and net roast uptake are editable scenarios. |
| Sections 2.4–2.6 and Fig. 4 | Equimolar choline chloride and malonic acid, preparation at 70 °C and leach at 80 °C | Interpret 1:20 as kg solid to kg DES for the example. Verify the ratio basis and actual slurry density before sizing. |
| Fig. 4e | Five paired Nd and Fe observations, 2–10 h | Use the pair from a single time. The 6 h point gives 95.4% Nd and 1.0% Fe. Do not substitute the abstract values. |
| Section 2.6 and Fig. 6 | Separate solids, precipitate oxalates directly and calcine at 900 °C for 2 h | Metal capture and collection fractions are assumptions. Mixed oxide purity cannot determine Nd recovery. |

The paper does not validate the optional crosscurrent separation. No extraction coefficient, solvent lifetime or engineering duty is inferred from unrelated papers. This module is independent of the Yu circuit and the Zhang reuse example.

## Example decision

At 1,000 kg/day, the feed contains 195 kg Nd and 532 kg Fe. The application assumes 99% retention, 20% net mass uptake on retained feed, 98% liquor separation, 98% Nd precipitation, 5% Fe precipitation and 99% solids collection. The six-hour example gives the following conditional results.

| Daily result | Direct precipitation | With extraction and stripping |
| --- | ---: | ---: |
| Collected Nd, kg | 175.108 | 163.938 |
| Fraction of initial Nd, % | 89.80 | 84.07 |
| Collected Fe, kg | 0.25549 | 0.00687 |
| Nd₂O₃ equivalent, kg | 204.242 | 191.214 |
| Fresh DES, kg | 1,639.44 | 1,639.44 |
| Heat supplied, MJ | 19,336.64 | 20,707.73 |
| Electricity, kWh | 500 | 500 |

The additional contacts reduce Fe carryover at the cost of Nd inventory. Neither column is a product assay. The electricity assumption is identical by construction. Add measured pumping, mixing and separation power before comparing routes. A defensible choice needs a product specification and actual distributions in the same loaded DES.

**Try a loss reduction.** Increase liquor recovery from 98% to 99% at fixed 95% regeneration. Fresh DES decreases by 225.72 kg/day. The extra clarified liquid also increases regeneration duty. Change the regeneration setting separately to distinguish these effects.

## Balance conventions

All flows are daily mass rates. The reference day begins and ends with equal carrier inventories. Start-up fill is excluded. The leach percentages apply to the retained element entering leaching. All untracked solids and net roast uptake leave in the cake. Spent alkali leaves as a lump equal to the solution charge. These assumptions close total mass without resolving hydroxide speciation, wash water, evaporation or off-gas chemistry.

1. Multiply retained feed by one plus fractional net uptake to obtain roasted solids. Multiply by the DES loading to obtain circulating carrier D. Carrier masses exclude solutes.
2. Split each dissolved element with the same liquor recovery f. Cake mass includes unreacted solids and entrained liquor. Metal-free DES returned is D f r for regeneration fraction r. Fresh DES is D(1 − f r). The default 23,760 kg/day circulation loses 475.20 kg/day with cake and 1,164.24 kg/day in regeneration. Split fresh DES in the mass ratio 139.62 to 104.06 for the assumed anhydrous equimolar blend.
3. For the optional branch, divide total organic to clarified carrier mass ratio R equally among N contacts. Each contact receives metal-free organic. With constant distribution coefficient K on a carrier-mass basis, the fraction left in raffinate is (1 + KR/N) to the power −N. Combine the loaded organic. Apply the same relation to stripping with its own liquid ratio, stage count and coefficients directed toward the strip phase. Residual metals are purged before carrier return. No capacity, phase compatibility or entrainment correction is implied.
4. Apply precipitation to metal reaching the direct liquor or combined strip. Each kmol of trivalent metal precipitated consumes 1.5 kmol anhydrous oxalic acid equivalent. Assign three hydrogen equivalents to the liquid balance. The dry equivalent is the metal plus three half-moles of oxalate per mole of metal. Other ions remain unresolved.
5. For complete oxidation, one mole of M₂(C₂O₄)₃ plus 1.5 moles of O₂ gives one mole of M₂O₃ and six moles of CO₂. Apply collection after conversion. Lost oxides leave as dust. CO₂ is a reaction equivalent, excluding utility emissions. No purity, safety or emissions compliance conclusion follows.

The external ledger excludes internal recirculation. Element residuals subtract the product and seven loss destinations from the input. Total mass residual subtracts external outputs from external inputs. The numerical balance closes by construction. Independent assays are needed to test the physical assumptions.

## Equipment and utilities

Use the [batch scheduling convention](KINETICS.md) with one vessel. Working volume equals daily slurry mass divided by density and complete batches per day. Nominal volume divides this by working fill. At 1,200 kg/m³, 80% fill and three batches the example requires 8.6625 m³. The previous standalone calculator uses a different loading basis. Zero complete batches suppresses volume and flags that the specified daily throughput is unattainable.

Fresh solvent heating uses heat capacity times 45 K. All DES and roasted solids heat through 55 K after cooling to 25 °C. Convert kJ to MJ. Add the assumed digestion, roast, solvent regeneration and calcination duties. Heat supplied is useful duty divided by delivery efficiency. Delivery losses are the difference. This is a duty estimate. It excludes explicit reaction enthalpies, heat integration and transient heat loss. Other equipment entries give throughput requirements. They cannot determine installed dimensions without residence times and design data.

## Reproduce and validate

Run `python reproduce.py` from the repository root. [Python verification](lab/verify_plant16.py) compares the staged JavaScript model against independent closed-form transfer factors and checks 118 scenarios, including zero recovery, full return and infeasible operating windows. Compare the [example ledger](lab/plant_example.csv), [editable inputs](lab/plant_inputs.csv), [leaching observations](lab/time_series.csv) and [model source](lab/plant16.js).

Before scale-up, measure each metal in the feed, digest liquor, roasted solids, cake washings, clarified liquid, purge, mother liquor, collected product and dust. Record carrier composition, phase masses and water content after every return. Test phase disengagement, loading limits and strip efficiency before enabling a physical extraction train. Meter each unit and reconcile mass and energy with propagated measurement uncertainty.
