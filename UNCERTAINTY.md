# Choosing a replacement schedule under uncertainty

Open **Uncertainty** in the [offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html). Each schedule treats 60 identical batches containing 24 mmol dissolved Nd in total. Each fresh charge is used one to six times. The [mass balance](REUSE.md) explains what happens to residual metal. No seventh contact is predicted.

## The decision

In the example, require at least 80% of dissolved Nd to reach the strip in at least 95% of simulated cases. Filter on that rule before comparing the four objectives. The table uses seed 2026.

| Uses | Share meeting floor | Mean recovery | Fresh organic, L | Partial USD/mmol | Partial kg CO₂e/mmol | Decision |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 100% | 83.29% | 60.00 | 15.058 | 8.975 | Dominated |
| 2 | 100% | 85.53% | 30.61 | 8.210 | 4.897 | Dominated |
| 3 | 100% | 87.00% | 20.81 | 5.958 | 3.556 | Dominated |
| 4 | 100% | 87.25% | 15.91 | 4.886 | 2.918 | Frontier |
| 5 | 100% | 86.93% | 12.97 | 4.268 | 2.550 | Frontier |
| 6 | 92.50% | 85.56% | 11.01 | 3.907 | 2.335 | Below target |

Moving from four to five uses costs 0.314 percentage points of mean recovery and saves 2.94 L of fresh organic per 60 batches. Six uses have the lowest mean partial cost, but 307 of 4,096 cases miss the floor. Try reducing the required share to 90% to see why the decision changes.

A schedule is dominated if an eligible alternative is at least as good on every mean and better on one or more. Recovery is maximised. Volume, cost and climate intensity are minimised. This comparison covers the six discrete intervals and uses no preference weights. A frontier can contain multiple sensible choices.

## Evidence and assumptions

The [six plotted pairs](lab/reuse_pixels.csv) come from [Zhang et al., Fig. 7a](https://doi.org/10.1016/j.molliq.2024.126730). All [seven input ranges](lab/risk_inputs.csv) are illustrative. In particular, the cost and greenhouse gas factors have no supplier or facility calibration. The defaults assume independent uniform inputs. The two chart axes share one pixel displacement across all cycles. This models a common reading shift. Independent bar errors and physical variability would require different inputs.

A scenario keeps the same uncertain inputs throughout all 60 batches. For each charge the model repeats the chart pattern. It assumes residual metal and fresh make-up do not change the observed fractional efficiencies. The 0–100% availability range deliberately spans two limiting cases. Narrow it when assay data become available.

For n uses, there are 60/n charges and W = 60 − 60/n extra washes. Fresh litres V include replacement of solvent lost between uses. With D mmol reaching the strip, calculate each intensity before averaging.

- Partial USD/mmol = (V × organic price + W × wash price) / D.
- Partial kg CO₂e/mmol = (V × organic factor + W × wash factor) / D.

Only fresh organic and extra washes enter these two metrics. Obtain consistent supplier boundaries and measured wash inventories before using the factors for engineering decisions. Acid, feed preparation, disposal, final product recovery and other common operations are outside the screen. Per-mmol comparisons are sensitive to excluded costs because D varies.

## Sampling and global sensitivity

The [JavaScript engine](lab/risk.js) draws 4,096 pairs of independent seven-input vectors with a seeded Mulberry32 generator. The same pairs are used for every schedule. The first vector A gives the scenario outputs. The second B supplies one exchanged coordinate at a time. Each schedule therefore needs 32,768 model evaluations. Sample percentiles use the nearest rank. Means and percentiles include missed targets.

For each output Y and input j, the Jansen total-effect estimate is the mean squared difference between Y(A) and Y(A with coordinate j from B), divided by twice the sample variance of Y(A). See [Jansen, 1999](https://doi.org/10.1016/S0010-4655(98)00154-4). A constant output has undefined indices. Interactions may contribute to multiple indices. Finite samples cause estimation noise. Values are exported without clipping.

At five uses the largest recovery index is residual availability (0.994). The largest cost index is fresh organic price (0.767). The assumed organic footprint leads the climate result (0.849). These rankings depend on the chosen ranges. Fresh volume depends only on loss for a fixed interval above one, so its theoretical loss index is one. The finite-sample estimate is 0.975 for this seed.

## Independent numerical checks

Run `python reproduce.py` from the repository root. The [Python verifier](lab/verify_risk.py) rebuilds the random samples with unsigned integer arrays and tracks every original Nd parcel separately. It checks means, quantiles, pass fractions, sensitivity entries and dominance against JavaScript. Both implementations use the same approximate figure inputs and scenario assumptions.

- [Eight-seed summaries](lab/risk_summary.csv) contain 48 schedule results. Four and five uses form the frontier in every run. Six-use pass shares span 92.38–93.63%. This range describes seed variation only.
- [Sensitivity estimates](lab/risk_effects.csv) give the default seed for all six intervals. Empty entries mark zero output variance.
- The interface tests exercise invalid ranges, fixed inputs, missing feasible schedules, reset and CSV structure.

For experimental validation, measure residual Nd before and after washing, organic volume losses and paired extraction and strip efficiencies across replicate campaigns. Estimate joint variation before treating scenario shares as reliability estimates. Use separate campaigns to test the resulting decision rule.
