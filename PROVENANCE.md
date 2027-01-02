# From source to decision

The source register links identifiers to DOI, locator, extraction limitations and supplementary access. U denotes supplied articles, W online process studies, M supporting chemistry and S additional supplementary comparators. Uploaded documents are omitted. The register spans selected work beyond the original date window where earlier work provides context.

| Record | Input | Transformation | Check |
| --- | --- | --- | --- |
| [U08 Yang](https://doi.org/10.1016/j.seppur.2023.125137) | Tables 5, 2 and 3 | Separate leach, roast temperature and roast time series | Table 5 contains 18 matched entries. The two roasting series overlap at one physical condition |
| [U04 Heo](https://doi.org/10.1016/j.hydromet.2024.106284) | Fig. 13 discussion and Table 7 | Keep alternative endpoints and recompute partition | Fe grade discrepancy remains open |
| [U05 Yu](https://doi.org/10.1016/j.hydromet.2023.106209) | Table 4 and Figs. 8b and 9 | Assay balance, digitised equilibrium and reaction stoichiometry | Independent stage calculation and carbon balance |
| [Pawar](https://doi.org/10.1016/j.cej.2026.179105) | Tables 3 and 6 | Separate hydrated sulfate example | Boiler unit unresolved, excluded from electricity subtotal |

## Editing the evidence

Edit the source definitions in lab/data.py or the appropriate model file. Maintain the study metadata in lab/studies.psv. Economic reference inputs live in lab/markets.csv. Run the root build and review all changes to screens, source locators, explanatory prose and fixture expectations together. Generated CSV edits alone do not propagate to every view.

For a new series record the feed assay, solid treatment, solvent identity and ratio, water content, time, temperature, mixing, phase ratio, denominator and analytical method. Keep extraction from a liquid distinct from leaching out of a solid. Document missing fields explicitly. Only combine observations that share a common basis.

## Decision rule

For each row form a vector of negative Nd transfer, Fe transfer and any selected quantities to minimise. Remove rows outside the inclusive limits. A competitor dominates when all its vector entries are less than or equal to the current entries and at least one is smaller. Unknown active objectives pause ranking. Among nondominated rows the highlighted choice gives priority to high Nd and then low Fe. For the illustrative limits, lab/pareto_audit.csv holds six evaluations per setting.

For phase closure use 100 × (aqueous exit concentration + organic to aqueous ratio × organic exit concentration) / aqueous inlet concentration, assuming unloaded organic and fixed phase volumes. For the full model assumptions, including the effect of the oxide conversion basis, see [Methods](lab/METHODS.md).

## Added evidence

R01–R08 are documented in the [audit](AUDIT.md) and [register](lab/sources.csv). R08 incorporates the previously separate Pawar case. R01 uses an abstract, R04 uses supplementary tables and R05 uses accessible table text. The calculations share these transcriptions. Source documents remain with their publishers.

See [U09 cycle provenance](REUSE.md) for the Fig. 7a dual-axis calibration and the distinction between the screening and cycling results.

[S03 additional sources and conventions](THERMODYNAMICS.md) document Table 2 contact data and the original UNIFAC subgroup estimates used for the two acids.

The [batch reactor analysis](KINETICS.md) uses U03 and U08 time points. K01 is an independent calculation example for hydrochloric acid leaching of phosphogypsum.

The [plant model](PLANT.md) uses U03 Table 1, Sections 2.3–2.6 and Figures 1, 4e and 6. The optional separation and all engineering inputs are scenarios.

[Plant economics](ECONOMICS.md) uses A01 for sulfuric acid context and EIA Table 2.4 for the historical electricity default. Equipment and acid comparator assumptions are editable scenarios.

[L01 and generation data](ENVIRONMENT.md) document Table 4 of Escribà-Gelonch et al. and the CEA and EPA national generation factors. All other plant footprint factors remain editable examples.

The [plant sensitivity review](EVIDENCE.md) documents V01, V02 and the derived R04 retention intervals.
