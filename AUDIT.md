# What the recovery figures measure

**Review cut-off 30 December 2026** · [Study register](lab/sources.csv) · [Methods](lab/METHODS.md) · [Local test results](CHECKS.txt)

A separation result needs a feed, an element, an operation and a denominator. Before comparing two percentages, write down where the metal starts and where it ends. A high percentage can describe a small part of the original inventory.

## How the sources were checked

The targeted review revisited the existing DOIs and searched publisher records, article text and supporting files for NdFeB, rare-earth recovery, deep eutectic solvents, leaching, selective extraction, stripping, iron removal, regeneration and alternative processes. It includes studies with identifiable systems or relevant chemistry, plus separate process comparators. Duplicate copies count once. The register has 35 records dated 2020–2026 and two earlier references. Fourteen are dated 2026. K01 is a separate 2022 Arrhenius comparator. Coverage is selective. Papers released later or missing from search indexes may be absent.

Read the **Check** and **Locator** columns together. Each record receives one primary label.

| Label | Count | What was checked |
| --- | ---: | --- |
| Abstract | 17 | Publisher summary, highlights or available excerpt. Use for context within the reported conditions. |
| Article | 11 | Selected results in the main text, tables or figures. Estimated plot readings remain approximate. |
| Supplement | 5 | Specific supporting tables, plots or captions for U01, S01, S02, S03 and R04. |
| Conflict | 4 | A balance, unit or model discrepancy affects a calculation. The disputed inference is on hold. |

A check covers the named claim. It cannot certify all underlying measurements. Missing supplements and unavailable raw replicates limit independent verification. The [input notes](lab/audit_notes.psv) describe these limits record by record.

## Start with dissolved metal

[Mao et al.](https://doi.org/10.11792/hj20261118) report single-contact extraction E and combined stripping S. For 100 g of one element already dissolved, the mass in the strip liquor is 100 × E × S when both efficiencies are fractions on consecutive inventories.

| Element | E (%) | S (%) | In strip (g) | Left in organic (g) | In raffinate (g) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pr | 97.84 | 97.61 | 95.50 | 2.34 | 2.16 |
| Nd | 98.41 | 96.84 | 95.30 | 3.11 | 1.59 |
| Dy | 99.97 | 81.09 | 81.07 | 18.90 | 0.03 |
| Tb | 99.80 | 93.29 | 93.10 | 6.70 | 0.20 |

At fixed Dy extraction, a 90 g target requires at least 90.027% stripping. The first measurement to request is the residual Dy assay in the organic phase after both strips. Closure here follows algebraically. Independent masses, volumes and assays would test physical closure. [Inputs](lab/hdes_2026.csv) · [Calculated balance](lab/hdes_balance.csv)

[Yang et al.](https://doi.org/10.1016/j.seppur.2023.125137) illustrate why this reasoning has limits. Their 28.07% leach, 99.35% extraction and 98.32% reverse extraction imply 27.42% only in a hypothetical single pass. Section 3.6 reports 85.27% overall Nd recovery. Table 6 gives 92.58 wt% Nd₂O₃ in the product. To reconcile the first two numbers we need the mass and grade of each residue charge, recycled liquor inventory, purges and the reference inventory used for overall recovery. Product purity cannot supply that information.

## Read the supplementary data

[Virtanen et al., Tables S2–S4](https://www.rsc.org/suppdata/d5/ta/d5ta09708h/d5ta09708h1.pdf) provide [11 element records](lab/filter_metals_2026.csv) and [ten groups of five cycles](lab/filter_cycles_2026.csv). The feed means total 97.66 wt%. The unassigned 2.34 percentage points remain open. At pH 3.7, 99.6 ± 0.6% Fe and 3.5 ± 2.8% Nd precipitated. On the means, 96.5% of dissolved Nd remained available. That percentage alone says nothing about later product losses.

The filter data measure combined elements in mg/g. The first and last five-cycle adsorption means were 1.880 and 1.697 mg/g. Intermediate means fluctuate. A fitted lifetime or Nd-specific recovery would require paired cycle assays, loading history and individual metal concentrations.

## Reproduce a published model

[Sharmmah et al., Tables 2–4](https://doi.org/10.1039/D6RA06427B) studied an aqueous acid comparator. We used [27 runs](lab/ultrasound_2026.csv) from accessible table text. The full quadratic has 15 coefficients for four variables. [Coded least squares](lab/review.py) and a [separate QR calculation](scripts/audit_data.py) in physical units agree on the same transcription.

| Response | Published R² | Refit R² | Published pure error | Rebuilt pure error | Held-out MAE (percentage points) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pr | 0.9875 | 0.532761 | 0.6659 | 1258.79341 | 17.2750 |
| Dy | 0.9437 | 0.943717 | 4.85 | 4.84669 | 7.3396 |

Pure error sums squared deviations from the mean at each repeated setting. The three Pr centre values of 89.1989%, 42.9111% and 82.8261% explain the large sum independently of the fitted coefficients. Verify publisher table alignment and the authors’ run sheet before using the Pr optimum. The current evidence cannot distinguish transcription, layout and reporting issues. No values were reordered.

Each of the 24 distinct non-centre settings was withheld once. Omitting all centre repeats reduces rank to 14, so centre predictions are blank. These diagnostics measure internal prediction error. A new laboratory dataset would be needed for external validation. [Per-run diagnostics](lab/response_diagnostics.csv) · [Fit summary](lab/response_audit.csv)

## Keep the comparisons fair

| Additional 2026 case | What it contributes | Reason to keep it separate |
| --- | --- | --- |
| [Yin, December](https://doi.org/10.1016/j.cej.2026.183039) | Fe crystallisation followed by extraction with less than 0.1% Nd transfer in the stated contact | Initial Fe and residual dissolved Fe have different denominators. |
| [Li, December](https://doi.org/10.1016/j.hydromet.2026.106919) | TOPO and HBTA extracted over 99% of each of four rare earths | Coal slag liquor and Al rejection cannot predict magnet Fe rejection. |
| [Santana](https://doi.org/10.1016/j.mineng.2026.110352) | 44% maximum average recovery from copper tailings | Trace grades and aggregate REEs preclude a direct Nd comparison. |
| [Peng](https://doi.org/10.1016/j.jece.2026.125157) | Gd/Nd separation factors of 617 under optimised conditions and 106 in real liquor | Case conditions differ. Matrix effects alone cannot be isolated. |
| [Pawar](https://doi.org/10.1016/j.cej.2026.179105) | Solvent recovery scenarios for hydrated sulfate | A different product and a boiler unit ambiguity limit climate comparisons. |

## Data boundaries and validation decisions

| Dataset family in [lab](lab) | Decision |
| --- | --- |
| Feed assays, endpoints, solid and solution balances | Retain non-detects and reported totals. U04 Table 7 yields 14.634 wt% Fe against 43.53 wt% printed. Exclude that reconstructed balance from calibration. U05 reports 0.02 g/L solid alongside 4.39 g/L rare earths. Start at delivered liquor until the unit and solvent ratio are confirmed. |
| Leach screens, panel labels, kinetic and equilibrium curves | Keep the 27 screening settings in four series. U03 Fig. 4 labels were checked separately from the abstract. Preserve 95.4% Nd at 6 h and 95.5% in the abstract. Digitised U08 and U05 coordinates carry reading uncertainty. |
| Fusion, phase diagrams and thermal events | Preserve measurement method and composition. S03 covers 28 interior liquidus points. Ideal calculations screen candidates. They cannot establish solvent stability. |
| Frontiers, sensitivities, predictions and fitted parameters | Derived outputs. Rounding tests describe printed precision. Grouped holdouts check prediction on omitted settings or formulations. Neither supplies experimental error bars. |
| Circuit stages, equipment sizing and economics | Engineering scenarios. Historical 2021–25 USGS and EIA series are context. Obtain current local quotes, actual losses, throughput and utility meters before making investment claims. |
| Climate inventory | Keep separate functional units. Exclude the unresolved boiler entry from electricity totals. Preserve unknown burdens as unknown. |

**Decision rule for future work.** Compare routes on split samples from one homogenised feed. Record replicate assays and blanks for all streams, including washes and solvent hold-up. Predefine an acceptable closure interval using measurement uncertainty. Compare recovery only at a common product specification. Report net solvent replacement, water, electricity, heat and waste per kg of that same product. The current collection cannot establish a universally superior process.

[K01](KINETICS.md) adds a separate phosphogypsum Arrhenius calculation. Yttrium is on hold because the source rate constants and activation energy disagree beyond printed precision.
