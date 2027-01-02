# MagnetLoop
**Decision tools for rare-earth recovery with deep eutectic solvents** · 0.19.0-rc.1 · Release candidate

**[Plant sensitivity and evidence review](EVIDENCE.md)** · Compare 2,048 matched scenarios per route, inspect acid leaching data and trace the limits of each inference.

How much neodymium can be leached while keeping iron transfer below a specified ceiling? MagnetLoop compares published experiments with the same feed and treatment basis. The offline application connects each decision to its reported values, assumptions and evidence gaps.

**[Download the offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html)** · [Methods](lab/METHODS.md) · [Sources](lab/sources.csv) · [Validation plan](VALIDATION.md) · [MIT software licence](LICENSE) · [Data terms](NOTICE.md)

Download or clone the project and open `docs/index.html` locally. GitHub's file viewer displays source. The application runs without a server. Links to papers require internet access.

## New · When do cost and climate targets agree?

Open **Plant footprint**. Change choline chloride production from the NaOH route to the choline hydroxide route. For the six-hour direct DES example, climate parity with the acid scenario changes from unattainable to 99.47% clarified return. This depends on illustrative production and treatment assumptions. Check the inventory before interpreting the ranking.

[Boundaries and evidence](ENVIRONMENT.md) · [Daily contributions](lab/environment_ledger.csv) · [Cost and climate comparison](lab/environment_frontier.csv)

## When does solvent recovery pay for itself?

Open **Plant economics** to compare direct DES precipitation, added extraction and stripping, and a sulfuric acid scenario. The example requires 92.22% clarified DES return to break even and 98.58% to match the acid scenario’s unit price. Both depend on illustrative costs and yields. Change the iron limit and feed ceiling before comparing investment decisions.

[Economics and boundaries](ECONOMICS.md) · [Economic inputs](lab/finance_inputs.csv) · [Capacity grid](lab/finance_grid.csv)

## Where does each kilogram go?

Open **Plant flowsheet** to trace Nd and Fe from magnet feed through roasting, leaching, separation and oxide collection. Compare the direct precipitation sequence with a hypothetical extraction and stripping train. Select a process box for stream details. Export the assumptions, losses, utilities and equipment requirements together.

[Plant model and limitations](PLANT.md) · [Daily stream ledger](lab/plant_example.csv) · [Scenario inputs](lab/plant_inputs.csv)

## How long should a leach run?

Open **Batch reactors** to compare three shrinking-core limits with an empirical plateau. Use the observed Nd and Fe series to select a contact time, then test vessel size against throughput and turnaround. The example uses six hours. Change turnaround from 1 to 2.1 hours to see why required nominal volume rises by 50%.

[Methods and examples](KINETICS.md) · [Kinetic fits](lab/reactor_fits.csv) · [Arrhenius comparator](lab/arrhenius_check.csv)

## Can a phase model guide solvent selection?

Open **NRTL and UNIQUAC** to compare fitted phase diagrams against 28 liquidus observations. Four new fits were tested at omitted compositions. None beat the best earlier model for its mixture. The 1:1 solvent screen therefore uses measured liquidus temperatures, viscosity and water content. Change the limits to see which mixtures warrant contact tests.

[Results and equations](THERMODYNAMICS.md) · [Model scores](lab/local_scores.csv) · [Held-out predictions](lab/local_predictions.csv)

## Which schedules meet a recovery target under uncertainty?

Choose **Uncertainty** in the application to compare six schedules across 4,096 matched scenarios. Four uses give the highest mean recovery in the example. Five use 18.5% less fresh organic at a loss of 0.31 percentage points of mean recovery. Change the illustrative ranges before applying the comparison to another setting.

[Decision and methods](UNCERTAINTY.md) · [Eight-seed checks](lab/risk_summary.csv) · [Sensitivity indices](lab/risk_effects.csv)

## When should solvent be replaced?

Open **Solvent reuse** in the offline application. Compare replacement after one to six uses on the same 60 batches. At the example prices and an 80% recovery floor, the lowest eligible partial cost occurs at five uses if residual Nd cannot be recovered. Change availability to 100% and six uses become preferable. The most useful next measurement is the Nd inventory retained after washing.

[Study design and validation](REUSE.md) · [Digitised inputs](lab/reuse_pixels.csv) · [Example results](lab/reuse_examples.csv)

## Choose a starting point

| Goal | What to try | What to look for |
| --- | --- | --- |
| Learn the chemistry | Start with the glossary and the 100 g balance. Switch from Dy to Nd. | Which step prevents 90 g reaching the strip? |
| Compare experiments | Follow the iron ceiling example below. Change the rounding rule. | Does the choice survive uncertainty in the last printed digit? |
| Audit a publication | Open the [December audit](AUDIT.md) and [27 published runs](lab/ultrasound_2026.csv). | Why does the Dy model reproduce while Pr remains on hold? |
| Design a study | Follow [methods](lab/METHODS.md) from feed assay to utility use. | Which measurements would permit a fair comparison per kg of saleable product? |

**December 2026 update.** [41 sources](lab/sources.csv) include 16 dated 2026. The register includes separate kinetics and climate comparators. Each record identifies the source material checked and an interpretation limit. The new comparisons span magnet liquors, slag, tailings and downstream separation. The leach optimiser compares settings within each experimental series. Plant scenarios are separate.

![Fe transfer against Nd leaching across Yang Table 5, with five frontier points](docs/figures/selectivity.svg)

## A decision you can reproduce

1. Open Optimisation. Select Yang’s solvent and temperature series and set the maximum Fe transfer to 0.03%. Keep minimum Nd at zero.
2. The 1,2-propanediol and maleic acid mixture (PRO:MA) at 90 °C has the largest feasible Nd transfer, 16.04%. Its printed Fe value sits exactly at the ceiling.
3. Switch to adverse rounding. The Fe endpoint rises to 0.035%. The preferred condition changes to 80 °C, where the printed values are 11.41% Nd and 0.02% Fe. The decision changes by 4.63 percentage points of printed Nd transfer.
4. Export the decision table to inspect which settings dominate each alternative. The limit is illustrative. A half-digit perturbation cannot substitute for replicate measurements.

[Yang et al., Table 5](https://doi.org/10.1016/j.seppur.2023.125137) concerns carbonylation residue. Nd transfer measures the fraction of starting Nd entering solution. It does not measure isolated oxide yield or purity.

## How much does prediction add?

![Grouped test errors for Nd and Fe using three predictive methods](docs/figures/benchmark.svg)

With one entire formulation withheld per fold, the temperature mean gave the lowest Nd mean absolute error, 4.486 percentage points. Fixed ridge gave the lowest Fe mean absolute error, 0.252 points. The Fe error exceeds the illustrative 0.03% ceiling. Use measured values for this decision. The small dataset cannot establish performance on new feedstocks.

## Explore the evidence

| Question | Starting point | Scope |
| --- | --- | --- |
| How stable is the solvent choice? | [Iron-limit notebook](notebooks/01_iron_limit.ipynb) | 18 conditions in one table |
| Can the metal balances be reproduced? | [Balance notebook](notebooks/02_balance_audit.ipynb) | Two independent experiments |
| What parameters drive phase predictions? | [Phase model checks](lab/model_scores.csv) | Binary liquidus models |
| Where does extrapolation fail? | [Prediction audit](lab/ml_predictions.csv) | Formulation-level holdouts |
| What equipment and inputs are implied? | [Circuit sizing](lab/unit_flow_sizing.csv) | A delivered-leachate scenario |
| Where are cost and climate assumptions missing? | [Climate inventory](lab/climate_inventory.csv) and [oxide values](lab/oxide_benchmarks.csv) | Downstream benchmark only |

The four optimisation series contain 27 settings. The wider register covers 41 selected studies including earlier background work. It is a curated collection. No claim of exhaustive coverage is made. The dashboard also documents separate economic, climate and reference-property sources.

## Reproduce

Use Python 3.12 and Node.js 22 or 24. From the repository root in a fresh Python environment run

```sh
python -m pip install -r requirements.txt
python reproduce.py
```

The second command rewrites generated files, rebuilds the dashboard, checks the numerical models and interface logic, regenerates the vector figures and executes notebook code in cell order. Interactive notebook editing requires a Jupyter client. For a faster audit of existing tables run `python scripts/check_release.py`. To run the historical scripts individually, change to `lab/` first. Full dependency ranges are in [requirements.txt](requirements.txt) and the previous numerical environment is recorded in [tested-versions.txt](lab/tested-versions.txt).

The [workflow](.github/workflows/checks.yml) runs on pushes, pull requests or manual dispatch. It has read-only repository permissions and no deployment step. The docs folder contains the static application and original plots. It can be served independently as a static website.

## Attribution

Use [CITATION.cff](CITATION.cff) for the software version. Cite the underlying studies separately using the DOI and table or figure locator in the evidence register. See [provenance](PROVENANCE.md) before reusing data.
