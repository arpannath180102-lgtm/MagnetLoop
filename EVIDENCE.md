# When do both cost and climate favour DES?

A solvent can recover most of the neodymium and still carry too much iron into the product. Start with the product limit. Then compare cost and emissions only for pairs of routes that meet it.

## Results at one tonne of dry magnet per day

The screen uses 2,048 matched sets of assumptions. Eligibility requires at most 2 g Fe per kg of Nd₂O₃ equivalent, available feed and an initial investment within USD 4 million. The oxide equivalent expresses Nd mass on an oxide basis. It says nothing about certified purity. The sulfuric acid comparator passes 958 times.

| Route | Eligible | Both eligible with acid | Lower price and climate impact at ChCl factor 3.60 | At 2.18 |
| --- | ---: | ---: | ---: | ---: |
| Direct DES | 1,294 | 802 | 16 | 31 |
| DES with extraction and stripping | 2,048 | 958 | 0 | 0 |

Changing choline chloride supply improves the climate result while leaving the purchase price fixed. This isolates the effect of the manufacturing inventory. Extraction improves eligibility in this scenario but adds losses and costs. A claim of general superiority would need matched trials. The counts depend on the chosen ranges and cannot predict the probability of commercial success.

[Complete results](lab/stress19.csv) · [Ranges](lab/ranges19.csv) · [Plant assumptions](PLANT.md) · [Financial model](ECONOMICS.md) · [Inventory boundaries](ENVIRONMENT.md)

## How to reproduce the screen

Run `python reproduce.py` from the project root. In the offline app open **Plant sensitivity** and switch the supply factor. This panel shows a fixed experiment so changing the live plant inputs leaves the benchmark reproducible.

1. [U03](https://doi.org/10.1016/j.seppur.2025.134176) supplies the paired 6 h point from Fig. 4e. Keep 95.4% Nd and 1.0% Fe together. The sulfuric acid case has separate assumed transfer ranges. The common feed and pretreatment make this a controlled model comparison.
2. [Sampling code](lab/stress19.py) uses Python Random seed 1901. Draw each of the eleven ranges independently and uniformly in file order. Reuse each draw across routes and supply choices. Defaults for other variables come from the plant, finance and environment input tables. Fix electricity at 0.710 kg CO₂e/kWh.
3. [Model runner](lab/runs19.js) calls the same mass balance, finance and inventory functions as the app. [L01 Table 4](https://doi.org/10.1039/D5SU00480B) supplies 3.60 and 2.18 kg CO₂e/kg ChCl. These production scenarios do not measure supplier prices or local emissions.
4. Sort all 2,048 results per route and supply case. Report ranks 103 and 1,946 and the mean of the middle pair. The triplets include ineligible draws to show engineering variation. Compare unrounded minimum selling price and climate impact strictly within eligible pairs. Python and JavaScript count those pairs separately using the same model outputs.

Correlation between regeneration heat, solvent return and composition remains unknown. The screen fixes reaction time and the published leaching endpoints. It omits experimental uncertainty in these endpoints and structural errors in scaling up the process.

## Independent measurements and limits

**V01, magnet leaching.** [Das et al.](https://doi.org/10.1039/D4RA08474H), section 3.3, Fig. 5a discussion, reports the [HCl series](lab/hcl19.csv). At 30 °C increasing HCl from 2 to 3 mol/L raises Nd, Pr and Dy transfer by 3.1, 3.1 and 4.2 percentage points. At 2 mol/L the dissolved Nd/Fe mass ratio divided by the feed ratio is 60.7/94.5 = 0.642. A ratio below one means the leachate is relatively richer in iron. The 3 mol/L iron and boron statements are qualitative. Filling either blank with 100 would invent precision. The authors also examined higher temperatures. This comparison applies only at 30 °C.

**R04, precipitation.** [Virtanen et al. supporting material](https://www.rsc.org/suppdata/d5/ta/d5ta09708h/d5ta09708h1.pdf) underlies the existing [transcription](lab/filter_metals_2026.csv). The new [11-element table](lab/retained19.csv) calculates the complement of precipitation at pH 3.7. On an independent 100-unit basis for each metal, 96.5 units of Nd and 0.4 of Fe remain centrally. Moving one printed ± term gives 93.7–99.3 and 0–1.0 respectively after clipping. These are sensitivity bounds with no assigned confidence level. The Fe lower bound reaches zero, so a finite upper enrichment factor cannot be inferred. No new supporting file was verified in this pass.

**V02, reactive precipitation.** [Zhou et al.](https://doi.org/10.1002/adfm.80230), published 11 December 2026, describe spontaneous rare-earth phosphate precipitation. The Ni–MH case reports 97.6% leaching and 93.4% recovery. The difference is 4.2 percentage points. Assigning this entire difference to one loss stream would require a common balance. The abstract mentions magnet scrap without a separate yield. Keep it out of NdFeB model calibration.

## Review record and a testable next experiment

The [register](lab/sources.csv) covers selected records through 31 December 2026. [Audit grades](AUDIT.md) describe the available material for each claim. This extension searched publisher pages, PMC and indexed article text for “NdFeB 60.7 94.5 leaching HCl”, “2026 NdFeB rare earth magnets leaching deep eutectic December” and “NdFeB magnets rare earth leaching supplementary table magnet composition”. Distinct DOIs count once. [Mao et al.](https://doi.org/10.1016/j.hydromet.2026.106960) is held outside the count because the indexed issue is January 2027 and a qualifying online date was unconfirmed. A DOI containing 2026 alone does not establish publication within scope.

The main gap is a matched acid comparator. Split independently prepared magnet lots across the three routes, block by lot, randomise run order and measure dry feed assays. Track Nd and Fe separately in residue, liquor, washes, strip, recycled solvent and final product. Weigh actual solvent makeup and meter regeneration heat over repeated cycles. Report paired differences by lot and propagate assay and flow uncertainty into closure. Reserve independent lots for prediction checks. These measurements would test whether the apparent eligibility advantage survives solvent ageing and whether any cost and climate advantage persists on a common product specification.
