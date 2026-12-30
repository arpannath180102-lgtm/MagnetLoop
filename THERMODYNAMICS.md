# Can a phase model guide solvent selection?

**First experiment.** Compare 1:1 TOPO + thymol with 1:1 TOPO + capric acid. In the offline application, open **NRTL and UNIQUAC** and raise the viscosity limit from 50 to 70 mPa s. Both then pass the example numerical limits. Lower the water limit after acid contact from 20 to 15 mol% and only TOPO + thymol remains. These limits illustrate a choice. They have no regulatory or process guarantee.

## Start with measurements

[Schaeffer et al., Tables 1–2](https://doi.org/10.1039/D0GC00793E) and [supplementary Tables S6–S7](https://www.rsc.org/suppdata/d0/gc/d0gc00793e/d0gc00793e1.pdf) supply the data. TOPO means trioctylphosphine oxide. Capric acid is decanoic acid. The second component always defines x₂.

| Equal mole fractions | Liquidus K | Margin at 298 K | Viscosity mPa s | Initial water mol% | After water mol% | After 1 M HCl mol% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| TOPO + thymol | 279.62 | 18.38 | 69.93 | 2.33 | 15.1 | 13.8 |
| TOPO + capric acid | 284.08 | 13.92 | 44.11 | 1.98 | 19.2 | 19.8 |
| Hydrocinnamic acid + capric acid | 288.65 | 9.35 | 11.29 | 2.62 | 20.3 | 16.0 |

The last two columns come from separate 24 h contacts at equal phase volumes. The margin uses the original binary liquidus. No post-contact liquidus was inferred. The two-acid mixture was least viscous but showed difficult phase disengagement in the authors’ separation study. That study targeted other metals. The separate [U06 study](https://doi.org/10.1016/j.molliq.2024.124697) supplies a rare-earth application for 1:1 TOPO + thymol. No extraction performance was assigned to the other formulations.

[Contact measurements](lab/contact14.csv) · [Liquidus data](lab/liquidus_data.csv) · [Thermal events](lab/thermal_events.csv) · [Pure components](lab/binary_properties.csv)

## Compare models on omitted observations

Each fit uses measured liquidus temperature alone. Remove one composition and its solid identity, refit both parameters, then predict the higher branch at that composition. Errors are in kelvin. The earlier reference is the best by held-out RMSE among ideal, symmetric Margules and asymmetric Redlich–Kister models.

| Pair | Model | Training RMSE | Held-out RMSE | Earlier reference RMSE | Crossing x₂ | Crossing K |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| TOPO + thymol | NRTL | 6.00 | 7.61 | 7.50 asymmetric | 0.7065 | 256.33 |
| TOPO + capric acid | NRTL | 6.86 | 9.22 | 6.88 symmetric | 0.6534 | 269.72 |
| Hydrocinnamic acid + capric acid | NRTL | 1.55 | 1.99 | 1.59 asymmetric | 0.5169 | 285.17 |
| Hydrocinnamic acid + capric acid | UNIQUAC | 1.64 | 2.12 | 1.59 asymmetric | 0.5123 | 285.73 |

None of these four fits improves the lowest earlier held-out RMSE. Selecting a reference on these same observations introduces selection bias. Small differences do not establish a statistically significant ranking. The 38 predictions use 28 distinct interior observations because both methods use the ten acid-pair observations.

**Crossing checks**

- TOPO + thymol has no S7 event to confirm the crossing. The NRTL model overpredicts the omitted equimolar point by 8.95 K.
- TOPO + capric acid has a measured 261.78 K liquidus at x₂ = 0.60. The NRTL minimum exceeds this by 7.94 K. S7 records multiple events from 250.91 to 258.18 K. Do not use this fit to set a minimum operating temperature.
- Both acid-pair crossings fall below the S7 range of 287.12–288.49 K. The earlier ideal crossing of 287.17 K lies inside it. Good prediction of liquidus temperatures and good prediction of the crossing are distinct tests.

S7 events were excluded from fitting. They offer a consistency check within the same study. The deletion span describes sensitivity to omitting individual points. It has no statistical confidence level.

## Reproduce the equations

With pure immiscible solids and negligible heat-capacity correction, the branch for component i satisfies

$$
T_i^{-1}=T_{m,i}^{-1}-\frac{R}{\Delta H_{fus,i}}\ln(x_i\gamma_i).
$$

The liquidus is the higher branch. Use the S6 endpoint 321.16 K for hydrocinnamic acid. Table 1 instead lists 321.75 K. See [input conventions](lab/METHODS.md). The fits use constant dimensionless parameters over each dataset. They should not be exported as temperature-dependent interaction energies.

For NRTL, set τ₁₂ = p₁₂, τ₂₁ = p₂₁, diagonal τ = 0 and Gᵢⱼ = exp(−0.30 τᵢⱼ). The dimensionless molar excess Gibbs energy is the sum over i of xᵢ times the ratio of Σⱼ xⱼ τⱼᵢ Gⱼᵢ to Σⱼ xⱼ Gⱼᵢ.

For UNIQUAC use coordination number 10, interaction factors exp(−pᵢⱼ) with diagonal factors one, volume fractions φᵢ proportional to xᵢrᵢ and surface fractions θᵢ proportional to xᵢqᵢ. The dimensionless excess Gibbs energy is

$$
g=\sum_i x_i\ln(\phi_i/x_i)+5\sum_i q_i x_i\ln(\theta_i/\phi_i)
-\sum_i q_i x_i\ln\left(\sum_j\theta_j e^{-p_{ji}}\right).
$$

Structural estimates use [original UNIFAC subgroup increments](https://www.ddbst.com/published-parameters-unifac.html). Hydrocinnamic acid uses 5 ACH + ACCH₂ + CH₂ + COOH, yielding r = 5.6718 and q = 4.424. Capric acid uses CH₃ + 8 CH₂ + COOH, yielding r = 7.5976 and q = 6.392. Only structural increments are used. Interactions are regressed here. No verified TOPO structural parameters were available for this implementation. See [activity coefficient conventions](https://dwsim.org/help/main/85-activity-coefficient-models.html).

The [regression](lab/sle14.py) uses six initial guesses with both parameters bounded between −12 and 12. It selects the lowest residual sum of squares among converged trials. A grid of 999 interior compositions checks increasing log activity ratio for every fit. This is a numerical convexity screen. It cannot rule out additional solid phases or prove global optimality.

Run `python reproduce.py` from the repository root. The [independent check](lab/verify_sle14.py) uses complex-step derivatives of g with respect to x₂ to recover ln γ₁ = g − x₂g′ and ln γ₂ = g + (1 − x₂)g′. It checks curves, crossings, prediction errors and RMSE against exported coefficients. It shares the input data and fitted parameters. External validation requires new measurements.

[Earlier fits](lab/model_scores.csv) · [New fits](lab/local_scores.csv) · [All deletion fits](lab/local_predictions.csv)

## Experimental priorities

Measure liquidus points around both sides of the estimated crossing, repeating thermal histories and reporting scan rates and replicate spread. Identify solid phases. Repeat after contact with a characterised rare-earth liquor. Record phase settling time, water content, viscosity and metal balances. For degradation, compare solvent-only controls with loaded samples using quantitative component assays before and after repeated exposure. Distinguish chemical conversion from solvent transfer into the aqueous phase. [M01](https://doi.org/10.1021/acssuschemeng.9b01378) provides a warning specific to choline chloride and malonic acid. It supplies no degradation rate for these three systems.
