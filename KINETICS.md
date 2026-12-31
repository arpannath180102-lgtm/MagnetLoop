# How long should a leach run?

Open **Batch reactors** in the [offline application](https://github.com/arpannath180102-lgtm/MagnetLoop/raw/refs/heads/main/docs/index.html). Choose a feed and set minimum Nd and maximum Fe transfer. Both percentages use the original amount of the corresponding element. The first sampled time meeting both limits and allowing a complete batch determines the example size.

## A decision from the data

[Yadav et al., Fig. 4e](https://doi.org/10.1016/j.seppur.2025.134176) report the time series for pretreated magnet material with choline chloride and malonic acid at 80 °C. From 4 to 6 hours, Nd transfer rises from 91.8% to 95.4% and Fe rises from 0.8% to 1.0%. By 10 hours, Nd reaches 95.9% and Fe reaches 1.3%. An example 95% Nd floor and 1% Fe ceiling select six hours. This observation lies on the Fe limit. Confirm assay uncertainty before accepting it. The abstract reports different values. This exercise keeps all points within the same figure.

[Yang et al., Fig. 9c](https://doi.org/10.1016/j.seppur.2023.125137) concern roasted carbonylation residue with ethylene glycol and maleic acid at 80 °C. The digitised Nd and Fe values at 5 h are approximately 27.5% and 0.010%. That is the first sampled time meeting 27% Nd and at most 0.012% Fe. The separate 28.07% headline result has a different reporting basis. Neither example establishes overall oxide recovery.

[Time series](lab/time_series.csv) · [Digitisation notes](lab/METHODS.md) · [Regression scores](lab/reactor_fits.csv) · [All omitted predictions](lab/reactor_predictions.csv)

## Model discrimination

Let X be leached Nd as a fraction. The first observation fixes (t₀, X₀). Early dissolution before this point is unknown. For each spherical limiting model solve g(X) = g(X₀) + k(t − t₀), capped at g(1). The models assume that measured Nd transfer tracks conversion of a reactive solid. Real phases can violate this assumption.

| Hypothesis | g(X) | Test to prioritise |
| --- | --- | --- |
| External film at constant outer area | X | Change agitation at fixed feed, temperature and size |
| Surface reaction | 1 − (1 − X)^(1/3) | Compare rates across characterised size fractions |
| Diffusion through a product layer | 1 − 3(1 − X)^(2/3) + 2(1 − X) | Examine the residual layer and test size dependence |

The comparator uses X = X₀ + A[1 − exp(−k(t − t₀))] with 0 ≤ A ≤ 1 − X₀. Its second fitted parameter permits an incomplete plateau. Constants are per hour under these specific normalisations. A change of model changes the meaning of k.

Fit in the original conversion scale by unweighted least squares. For each shrinking-core law search the rate intervals divided by saturation at observed times. For the plateau, solve the bounded amplitude analytically for each trial k between 10⁻⁸ and 3 per hour. The earlier kinetics panel uses a discrete rate grid. Small differences follow from using a continuous rate search here.

| Model | U03 omitted RMSE | U03 final error | U08 omitted RMSE | U08 final error |
| --- | ---: | ---: | ---: | ---: |
| Film | 4.078 | 4.100 | 0.836 | 1.629 |
| Surface reaction | 2.361 | 3.040 | 0.768 | 1.497 |
| Product layer | 2.551 | 3.384 | 0.544 | 1.057 |
| Empirical plateau | 1.026 | 0.412 | 0.431 | 0.685 |

Errors are percentage points. Omit each non-anchor time, refit and pool the errors for RMSE. The final absolute error uses earlier times only. The four U03 and six U08 omissions per model share an anchor. The plateau wins on these series. This cannot identify a limiting mechanism. Sparse times, no replicate errors and the unmeasured initial transient restrict inference. Neither model predicts Fe. No estimated curve supplies the sizing decision.

## Batch capacity and sensitivity

Let M be dry kg per operating day, C dry kg per cubic metre of mixed slurry, H hours available each day, t contact hours, u hours for other operations, N identical vessels and f working fill as a fraction.

- Complete batches per vessel per day B = floor(H / (t + u)). If B is zero the schedule is infeasible.
- Working volume per vessel = M / (C N B). Nominal volume = working volume / f.
- The example M = 1,000, C = 50, H = 24, u = 1, N = 2 and f = 0.8 is hypothetical. At 6 h each vessel finishes three batches. Nominal volume is 4.167 m³ per vessel. Doubling throughput requires 8.333 m³ each at the same loading and schedule.
- Change turnaround from 1 to 2.1 hours. Each vessel can now finish only two complete batches in 24 hours. Nominal volume rises to 6.25 m³. This assumes no overnight carryover and no shared resource constraints.

The printed liquid-to-solid ratios are not converted to slurry loading. Changing loading or scale can affect mixing, suspension, heating and leaching. Check actual slurry volume, heat-up and cooling times, power requirements, corrosion, filter capacity and measured kinetics before equipment selection.

## Arrhenius audit

Temperature sweeps in the two magnet-related studies do not supply replicated time courses at each temperature here. A single endpoint cannot validate the rate mechanism. No DES activation energy was assigned.

[K01, Minerals 12 (2022), 703, Tables 6–7](https://doi.org/10.3390/min12060703) reports cylindrical mixed-control rate constants for phosphogypsum in hydrochloric acid. Convert Table 6 by multiplying by 0.001 to obtain inverse minutes. Regress natural log rate against reciprocal absolute temperature at 303.15, 333.15 and 353.15 K. Multiply the slope by −8.314462618/1000 to obtain kJ/mol. The output CSV reports ordinary R². Three points leave one residual degree of freedom.

| Species | Refit kJ/mol | Reported kJ/mol |
| --- | ---: | ---: |
| La | 17.20 | 17.19 |
| Ce | 16.04 | 16.04 |
| Y | 28.02 | 22.41 |
| Nd | 14.90 | 14.90 |
| Total REE | 20.65 | 20.65 |

For each species vary each printed rate independently by ±0.000005 per minute. The linear slope in log rates reaches its extrema at the eight corners. For Y the resulting 27.93–28.11 kJ/mol excludes 22.41. Check original rate records and table alignment before interpreting this discrepancy. The interval measures rounding only. These constants are excluded from the DES calculations.

[Table 6 inputs](lab/arrhenius_rates.csv) · [Recalculation](lab/arrhenius_check.csv) · [Rounding bounds](lab/arrhenius_rounding.csv)

## Reproduce and extend

Run `python reproduce.py` in the repository root. The [verifier](lab/verify_reactor15.py) checks the model implementation across Python and JavaScript, reconstructs Arrhenius slopes from pairwise differences, and checks batch capacity for 576 cases. It tests calculations on shared observations. Independent experiments remain necessary.

For a DES activation energy study, collect full time courses at several temperatures on split samples of a characterised feed. Include early times and independent replicates. Record particle size, water content, agitation, solids loading, actual temperature and phase assays. Test whether the same rate description applies across temperatures before regressing its rate constants. Reserve an independent temperature for prediction.
