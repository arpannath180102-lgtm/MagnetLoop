# MagnetLoop Lab · December 2026
Open ../docs/index.html in a modern browser. The atlas works offline. External article and supplementary links need a connection. No experimental or proprietary thesis results are included beyond publicly reported literature values. No third-party article files are redistributed.

## Reproducible study
Which reported conditions maximise Nd transfer at a specified Fe transfer ceiling within the same material and series? Where do separation, solvent reuse, feed inventory and reporting inconsistencies change the interpretation?

Run python build.py from this directory (Python 3.11+ with dependencies in requirements.txt). Run node test.js with Node 18+ to exercise the embedded JavaScript with a simulated page. No browser renderer or download manager is tested. The browser uses the embedded dataset and changing any CSV alone will have no effect. Edit data.py or studies.psv to change data, rerun and review narrative, labels and tests after any changes. index.in holds the presentation and client logic.

## Files
- sources.csv and studies.psv contain the evidence register. Read Access and Locator for study-specific limitations. U identifies an uploaded paper, W an online process paper, M supporting chemistry, S a further comparator reviewed via its supplementary file. The duplicate U06 PDF contributes once. DOI links and file links are pointers to the publishers. Blank supplement fields signify unverified access, never proof that the authors supplied no file.
- screens.csv is the input for the four series. Treat (source, locator, solvent, setting) as the key. Setting is leach temperature in °C for Table 5 and Fig. 13, roast temperature in °C for Table 2 and roast duration in hours for Table 3. Percentages are percentages of initial elemental inventory. Rows can refer to overlapping experiments. They are not independent replicates.
- frontiers.csv flags nondominated points using central reported values. Fe half-digit is derived from the number of displayed decimal places. The decision rule maximises Nd then minimises Fe subject to the ceiling. Rounding mode adds the half-digit to Fe for eligibility only. Thresholds are user choices. No extrapolation or statistical confidence implied.
- magnets.csv contains reported wt% and accompanying ± terms. ND is below detection, NA unavailable. See U01 ESI Table S1. Two columns only. Calculated kg in the interface are a unit conversion.
- properties.csv contains U05 Table 2. The viscosity and TOC screen minimises both. TOC is a reported concentration and does not establish a solvent loss rate.
- extraction.csv and closure.csv are published inputs for U05 and U04. phase_check.csv and solid_check.csv contain derived values. The phase test uses O/A = 2. The U04 table reconstruction explicitly assumes comparable mass bases. Do not use the inconsistent Fe result to size a plant.
- endpoints.csv retains individual endpoints. Stage percentages cannot be pooled across source, feed or stage. Protocol details in S01 come from supporting Fig. S9. S02 provides qualitative evidence only.
- The access log covers the supplied studies individually. Some additional online abstracts lack detailed protocols and no separate datasets have been verified for W or M records. Titles in the Study field are abbreviated descriptors. Resolve each DOI for the formal citation.

## Priorities for independent validation
Obtain U04 supporting Table S1 for end-to-end closure, U05 source details for leach loading, U03 supplemental composition, U06 raw equilibrium data, U07 supplementary measurements and U10 detailed recovery inventory. Reconcile units and identify shared samples before regression. Do not fit a universal yield predictor to these heterogeneous endpoints.

## Version 3 • Kinetics and ideal liquidus
Run python build.py then node test.js. The phase fit requires SciPy. Install requirements.txt before rebuilding. models.py holds the extracted markers and kinetic fits. analysis.in and analysis.js extend the main template. The report and all derived CSVs are generated locally. The browser shows rounded fit coefficients. The fit summary uses full precision before rounding. The controls change the displayed series, target, fusion record and mole ratio. The kinetic model is fitted during the build.

### Reading the figures
- U03 DOI 10.1016/j.seppur.2025.134176 p. 6 Fig. 4e. Read the bar labels at 2, 4, 6, 8 and 10 h. The 6 h 95.4% value is local to this panel. The abstract's 95.5% is kept separately. The vertical bars were not digitised or interpreted as standard deviations.
- U08 DOI 10.1016/j.seppur.2023.125137 p. 6 Figs. 8 and 9c. Render page with pdftoppm -f 6 -l 6 -scale-to 4400 -singlefile -png input.pdf page. Image dimensions were 3301 by 4400. Subtract the top-left crop coordinates recorded in marker_positions.csv. Within the crop, pixel y increases downwards. Read marker centres in order of increasing time or ratio. Nd in 9c is calibrated at 593 px for 5% and 88 px for 30%. Fe uses the separate lower scale with 796 px for 0% and 713 px for 0.03%. In 8a, y=855 and 105 map to 0% and 30%. In 8b, y=797 and 111 map to 10 and 110 mPa s. Printed precision in CSVs is for reproduction and does not establish analytical precision. A two-pixel shift corresponds to about 0.10 pp Nd or 0.00072 pp Fe for Fig. 9c. Raw images and papers are excluded.
- The figure and prose disagree slightly at 5 h. No averaging or cross-study pooling. The holdout prediction is a single internal diagnostic with no claim to batch-level generalisation.
- fusion.csv links two NIST WebBook entries. A two-component ideal liquid model with pure solid phases provides a reference only. It does not determine the actual eutectic, match a COSMO-RS calculation or establish solvent stability. The literature ratios all fall on the maleic-acid branch.

## Version 4 • Non-ideal liquidus screening
Open ../docs/index.html locally. This standalone file requires no dependencies. Build with Python 3.11+ and requirements.txt, then run node test.js. The simulation of page controls does not test visual rendering or actual downloads.

The thermodynamic data come from Schaeffer et al. (2020), DOI 10.1039/D0GC00793E, Tables 1 and 2 plus supplementary Tables S6 and S7. Use sources.csv to locate the files. S03 extends the U06 discussion only through the common TOPO–thymol formulation. S03 did not supply the rare-earth extraction data.
- nonideal.py contains the transcribed inputs, mathematical model and fitting procedure. Table S6 pure endpoints and Table 1 enthalpies in J/mol determine the pure branches. Hydrocinnamic acid has two different pure temperatures (321.16 K in S6 and 321.75 K in Table 1). We use 321.16 K, which also affects the reconstructed activity coefficients. Coefficients calculated from the tabulated numbers need not exactly match the article. Published gamma values were not fitted.
- liquidus_data.csv contains all 28 interior compositions. MP and DSC identify measurement methods. x2 is the fraction of the second named compound, solid_index refers to the named component order. binary_properties.csv provides pure component inputs. thermal_events.csv keeps the Table S7 events separate from the liquidus observations. Empty second fields denote one reported event. The absence of thymol events in S7 is not evidence that no transition occurs.
- model_scores.csv reports training and leave-one-composition-out scores and sensitivity of the estimated crossing. predictions.csv gives a row for each model at each mixture. Residual direction is prediction minus observation. Refits exclude both the target temperature and its solid label. The ideal reference is fixed. Parameter bounds are analysis choices. The maximum-temperature branch objective is piecewise smooth, so multistart optimisation does not guarantee global minima.
- binary.in and binary.js contain the new views. The selected model is recomputed from the scores for each binary. An individual model can be forced for comparison. The HTML shows binary liquidus margins only. Unknown water uptake, dissolved ions, thermal history or multiple solids can change measured behaviour.
- Models are exploratory. The best cross-validation score has selection bias. An independent dataset is needed before using the fitted coefficients for equipment decisions. No phase-equilibrium parameters were transferred to other binary systems.

## Version 5 • Prediction benchmark and grouped uncertainty
For the interactive lab open ../docs/index.html. To regenerate from the code use Python 3.11+ with a compatible NumPy, SciPy and scikit-learn combination. The tested environment is specified in tested-versions.txt. The source package contains no publisher PDFs.

    python -m pip install -r requirements.txt
    python build.py
    python verify.py
    node test.js

### What is measured
Yang et al., 10.1016/j.seppur.2023.125137, Tables 4 and 5. Six component molarity pairs and 18 reported temperature/transfer rows are linked by solvent code in ml_inputs.csv. The feed is carbonyl residue. The six formulations are the grouping unit. Outputs refer to transferred element as a percentage of that element in feed, not purity. No extra samples are created from other panels. Formulations are chemically related. There are no independent replicate lots for external testing.

Yadav et al., 10.1016/j.seppur.2025.134176, page 6 Fig. 4a–d. yadav_panels.csv transcribes the labels of 17 plotted settings. Keep panel context with each value. Heo et al., 10.32390/ksmer.2023.60.5.284, Table 3 and Figs. 1–4 discussion. heo_phases.csv records 9 single-material and 3 combined-feed conditions. Blank cells are structurally missing. Neither source enters fitting. Together they illustrate why changing phases or protocols can invalidate pooled regression.

### Validation
learn.py leaves each formulation entirely out of fitting, for each metal. Ridge uses a standardised three-column design with a free intercept and unscaled target. Fixed penalty is 1. The tuned model repeats the grouping inside training only. Inner selection minimises all-temperature MAE for each training fold. ridge_sensitivity.csv is exploratory and never selects outer parameters. inner_selection.csv records the six chosen penalties per metal. Machine learning methods and the temperature-specific mean have no target-mixture outcomes available. The two midpoint methods explicitly require the withheld group's 80 °C assay and are scored only at 70 and 90 °C.

ml_predictions.csv contains 156 model outputs, not 156 independent measurements. Reduced-training bounds come from dropping each additional training formulation and refitting. They are not interval forecasts. ml_scores.csv contains errors in percentage points, with limits from removing an evaluation group after fitting. paired_sensitivity.csv resamples fixed paired errors with replacement over all six-element ordered sequences of six formulations, using linear quantiles. No new independent observations result. Shared training sets and chemical families limit inference. The dashboard shows a sensitivity range, not a calibrated confidence interval.

Use the results to plan assays rather than to approve a solvent or specify a plant. Record new feed lots, independent repeats, analytical uncertainty, water fraction and mineralogy before measuring prospective performance. Check method performance on previously unseen chemical families as well as new combinations of familiar components.

## Version 6 • Process and equipment screening
Start with ../docs/index.html. The unit-flow case assumes 1 m³/h leachate, one train, three ideal extraction stages, an organic/aqueous ratio of two and an illustrative total settler flux of 4 m³/m²/h. All calculated volumes are active liquid hold-ups. No mechanical design or scale-up validation is implied. The leachate assay is fixed in the element table. The interactive model uses only combined Nd, Pr and Dy and cannot predict Fe carryover.

Run python build.py, node test.js, python verify.py and python verify_circuit.py. The last command generates the unit-flow sizing, stage profile, curve and check CSVs. It also solves all stage equations simultaneously by bounded least squares from an independent starting guess and compares results with the JavaScript bisection solver. Both implementations use the same digitised isotherm. This checks arithmetic only. Browser rendering and download behaviour are unverified.

### Traceability and limitations
Yu et al., Hydrometallurgy 223 (2024) 106209, DOI 10.1016/j.hydromet.2023.106209. Fig. 8b on p. 8 was read from the user-supplied article. Recreate the plot crop with pdftoppm -f 8 -l 8 -singlefile -scale-to 4800 -x 1860 -y 3540 -W 1100 -H 810 -png input.pdf fig8b. Origin (175,682), x=3 at pixel 1010, y=3 at pixel 88. Five marker centres are in process.js. The assumed origin anchors the first line segment. The uncertainty demonstration applies the same signed horizontal and vertical displacement of three pixels to all five nonzero markers in four combinations, holding the origin fixed. This is not a statistical interval. Do not infer ppm-scale performance or equipment guarantees from large predicted stage counts.

Table 4 p. 9 uses 15 min contact for extraction and 30 min for stripping. The model assigns these to each extraction contact and one strip contact. Fig. 9 shows conversion to solid oxalate and roasting. No mass balance from original magnet to leachate can be justified until the solids-loading unit is clarified. The table and discussion also disagree about the solvent ratio. Use the measured table endpoints as the reference. The theoretical mixed oxide equivalent excludes contamination and losses and uses 15.999 g/mol oxygen. The feed model is constant-flow, with ideal contacts and solute-free returning organic. Solvent degradation, entrainment, recycle impurities and volume changes require additional measurements.

Settler equation and separate copper sensitivity case: https://www.saimm.co.za/Conferences/Copper2015/29_CCBM30_du_Preez_291-302.pdf#page=7
Na2C2O4 molar mass: https://webbook.nist.gov/cgi/cbook.cgi?ID=C62760
Elemental masses: https://ciaaw.org/atomic-weights.htm

Before pilot design obtain low-concentration equilibrium measurements, metal-specific transfer curves, stage efficiency, phase disengagement flux, strip yields, slurry handling data, water balance and solvent loss rates. Measure fresh oxalate consumption before costing. The gross strip charge cannot be used as measured net consumption.

## Version 7 • Economic screening
Open ../docs/index.html directly. The application works offline. Use the previous build commands plus python verify_economics.py to regenerate oxide_benchmarks.csv. Node is now required for the build. The JS module economic.js calculates balances, economic-ui.js handles presentation and exports, and markets.csv holds the historical inputs. Year 2025 uses USGS estimates. Values represent nominal USD of each year. Do not compare as inflation-adjusted prices.

### Evidence and data sources
- Yu et al., U05, Tables 2 and 4 and Fig. 9. The economic boundary begins with delivered leachate and ends with mixed oxide. Only feed throughput is shared with the stage simulator. The economic split remains fixed at the published reference. Do not use a revised flow without revisiting annual capital, staffing and utility entries.
- https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-rare-earths.pdf — Nd and Pr oxide price series (USD/kg), 2021–25.
- https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf#page=158 — Heavy Rare Earths, Dy oxide (USD/kg), 2021–25.
- https://www.eia.gov/electricity/Annual/table.php?t=epa_02_07.html — industrial US electricity, annual cents per kWh divided by 100.
- Sodium oxalate and atomic weights use the sources above. The reference sum is an oxide-equivalent proxy. A mixed product does not automatically qualify for individual high-purity market prices. Pr oxide stoichiometry may differ from Pr2O3. Do not combine separate Dy sales with mixed-product revenue.

### Interpretation and verification
The opening yield and payability are 100% upper-reference assumptions. All missing costs stay blank. The default case cannot supply profitability. Use qualified quotes, declared mass basis and measured losses. A zero entered intentionally includes the category at zero. Gross charge is a circulating quantity. Maximum single-input prices ignore all other expenses. Hours and discount rates are user scenarios. All monetary assumptions should be consistent with the chosen period and site.
The script verify_economics.py tests 90 artificial arithmetic fixtures across five years, two Dy settings, three discount rates and three lives. It discounts discrete annual cash flows against an independent capital recovery calculation and checks every required cost input for missing data. No fixture is used as a plant cost estimate. Numerical validation and simulated UI tests do not cover a real browser or the validity of commercial assumptions.

## Version 8 · Climate and resource screening
Start with ../docs/index.html. Rebuild using python build.py followed by node test.js. The build runs impact.py to create climate_inventory.csv and inserts impact.in and impact.js. The inventory is long form. Read quantity, basis, status and unit together. Blank values mean unknown. The tests compare the embedded reference calculation with Python, then exercise synthetic inputs. The export contains scenario values, so record sources for any manual overrides separately.

Yu et al. (10.1016/j.hydromet.2023.106209) Table 4 reports the organic assay. Convert mg/L to kg/m³ and multiply by 2 for the phase ratio. Sum metal mass plus 1.5 mol O per mol of trivalent metal. Apply a common yield before precipitation. Complete oxidation gives 3 mol CO2 per mol metal from precipitated oxalate. This excludes excess reagent, fuel and entrained organics. A measured process-only value replaces that scenario. A constant carbon ratio at varying yield follows from the assumption of proportional loss before precipitation. Loss after calcination would change the ratio.

Prioritise metered furnace and auxiliary electricity per batch, dry mass and assay of final product, off-gas flow and composition, net solvent loss and fresh oxalate after recycle. Measure non-electric fuel or steam, water and residue flows over the same period. Use a consistent 100-year factor method, geography and year. Give each burden a single owner to prevent double counting. The two published grid averages are operational sensitivities only. Neither populates the life-cycle factor cells. This is a screening calculation with no uncertainty interval or ISO review.

Pawar et al. (10.1016/j.cej.2026.179105), Tables 3 and 6 and section 2.1.4, are a separate process example included as R08 in the expanded 36-record register. Pilot reduction = 100 × (1 − 0.963661 / 8.190486). Values are transcribed from the paper. Supplementary S1 and S2 were not independently audited for this example. The boiler unit in the accessible text is unresolved. No boiler electricity inferred. No transfer of sulfate results into the oxide model.

## Version 9 · Discrete multi-objective optimisation

Open ../docs/index.html offline. Run python build.py followed by node test.js. The Python enumeration in pareto.py builds pareto_audit.csv. The JavaScript in pareto.js evaluates user scenarios and exports the current decision table. The tests compare 27 rows across three uncertainty modes and two operating preferences, including all dominator identities. Process values in test.js are synthetic arithmetic fixtures only.

The series numbers follow Yang Tables 5, 2 and 3 and Heo Fig. 13 discussion in that order. Each row number is local to its series. The audit fixes minimum Nd at zero. Initial Fe ceilings are UI examples. Setting is leach °C, roast °C, roast hours or leach °C respectively. The status of an excluded row takes precedence over dominance. A frontier row has no feasible competitor that is at least as good on every objective and strictly better on at least one. No interpolation is used.

The optional fields use kg fresh DES, USD and kg CO2e per kg elemental Nd dissolved. Use quantities from the same batch and boundary divided by dry feed mass times feed Nd mass fraction times the Nd leach fraction. Do not substitute gross circulating DES or oxide output. User intensities are held fixed during rounding tests. A pending ranking means at least one feasible candidate lacks a selected input. A switch back to published objectives ignores all three optional fields. The earlier cost and climate modules are independent downstream calculations.

In Yang Table 5 the 90 °C PRO:MA point sits exactly on a 0.03% Fe cap. With adverse rounding its upper Fe value becomes 0.035%. The 80 °C condition has upper Fe 0.025%. Resolving this decision requires more precise Fe assays and replicate runs. In the Heo case the Table 7 balance and Fig. 13 discussion fall on opposite sides of a 1% Fe cap. Reconcile the corresponding batch and denominator before using a single value. The rounding checks are sensitivity scenarios, not confidence intervals.

## December evidence and teaching modules

Edit studies.psv and audit_notes.psv together using the same ID. R01–R08 are additions to the register. The four input files ending in _2026.csv are read by review.py and integrate.py during the build. Rebuild with python reproduce.py from the repository root. The [audit](../AUDIT.md) maps inputs to sources, units and hold decisions. The physical-unit QR check in scripts/audit_data.py independently recomputes predictions using the same transcription. The interface uses the embedded data from the last build.

## Solvent reuse

See the [six-cycle model](../REUSE.md) for figure calibration, stock balances, illustrative prices and the independent parcel test.

The [uncertainty module](../UNCERTAINTY.md) reads risk_inputs.csv and reuse_pixels.csv. Run python reproduce.py from the root to refresh risk_summary.csv and risk_effects.csv.

## Local composition models

See the [model protocol](../THERMODYNAMICS.md) for NRTL and UNIQUAC fitting, molecular size estimates, the thermodynamic derivative check and contact screening.

## Batch leaching

[Model definitions, source locators and verification](../KINETICS.md) cover reactor15.py, reactor.js and verify_reactor15.py. The arrhenius_rates.csv inputs come from K01 Tables 6 and 7.

## Integrated plant model

See [plant conventions](../PLANT.md) for carrier return, crosscurrent distribution, element balances, dry oxide equivalents and duties. Run python reproduce.py from the repository root to refresh plant_example.csv.

## Integrated economics

See [financial equations and assumptions](../ECONOMICS.md). The finance_inputs.csv file defines controls. Run python reproduce.py in the repository root to rebuild finance_grid.csv and check the JavaScript calculations.

## Plant footprint

[Boundaries, factors and model checks](../ENVIRONMENT.md) apply to environment18.js. Run python reproduce.py from the repository root to regenerate the example inventory and frontier.
