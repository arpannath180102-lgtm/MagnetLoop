# What is checked and what remains open

The build exercises grouped prediction holdouts, circuit solutions, economic fixtures, missing inputs, simulated interface events, rounding and Pareto decisions. Python and JavaScript use shared source inputs. Agreement verifies implementation consistency. A shared transcription error could survive both implementations.

| Priority | Question | Evidence needed before drawing a stronger conclusion |
| --- | --- | --- |
| 1 | Does 90 °C meet the Fe ceiling? | Obtain raw Fe values for both temperatures. Compare independent replicates with blanks, assay uncertainty and limits of quantification. Predefine a rule for an upper uncertainty bound relative to the ceiling. |
| 2 | Which Fe distribution is defensible for Heo? | Reconcile sample basis, phase yields and grades against original records. The reconstructed 14.633955 wt% differs from the printed calculated 43.53 wt%. Do not calibrate to this row. |
| 3 | Can a model transfer to new solvents? | Lock the model before evaluating independently collected formulations. Report absolute errors and false passes at the chosen Fe limit. |
| 4 | Can two routes be compared? | Obtain matched feed, product assay, recovery, net solvent losses, utility meters and waste treatment on one common functional unit. Verify stage balances before comparing cost or climate. |

## Release checks still required

Open docs/index.html in desktop and mobile browsers. Check chart legibility, keyboard navigation, a reset and a CSV download. Verify the remote workflow in the intended repository. For new contributions, record source terms and update the citation and provenance files.

## December 2026 evidence checks

The [audit](AUDIT.md) distinguishes numerical agreement from source verification. Hold the R05 Pr optimum until Table 2 response alignment is independently confirmed. Resolve the U05 solids unit before making feed-to-product estimates. Request U08 cycle inventories before attributing its reported overall recovery to a single pass.

See [solvent reuse validation](REUSE.md) for the 216 numerical checks and the proposed independent experimental test.

The [uncertainty analysis](UNCERTAINTY.md) adds eight-seed numerical validation and identifies the measurements needed for predictive validation.

[S03 model validation](THERMODYNAMICS.md) covers 28 interior observations, 38 held-out predictions and the S7 crossing check.

[Leaching and batch validation](KINETICS.md) covers conditional time-series fits, the reported K01 discrepancy and batch sizing assumptions.

The [integrated plant checks](PLANT.md) cover closed-form transfer, metal and lumped mass balances, duty accounting and equipment scheduling.

[Plant economics checks](ECONOMICS.md) use discrete discounting, return thresholds and eligibility checks across three routes. No commercial inputs have been certified.

[Plant footprint checks](ENVIRONMENT.md) include 61 scenario sets, matched route comparisons, water accounting, dominance and marginal solvent-return thresholds.

The [matched route checks](EVIDENCE.md) cover eligibility, climate factors and joint wins. Independent experimental validation of the complete flowsheet remains open.
