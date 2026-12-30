# How many times should the organic phase be used?

[Study U09](https://doi.org/10.1016/j.molliq.2024.126730) · [Figure readings](lab/reuse_pixels.csv) · [Example results](lab/reuse_examples.csv) · [Model](lab/reuse.js) · [Independent checks](lab/verify_reuse.py)

## Start with one question

After stripping, where does the remaining neodymium go? Some may stay in the organic phase and reach a later strip. Some may leave in entrained solvent, wash liquor or the spent charge. A single extraction percentage cannot answer this question.

Open **Solvent reuse** in the offline application. Leave the inspection interval at six. Change residual availability from 0 to 100%. Follow the opening and closing inventories. The recovery floor applies to the combined strip liquor from all batches. No oxide product or whole-magnet yield is implied.

## An illustrative decision

Use 60 equal batches because every interval from one to six divides 60 exactly. Each new charge resets the empirical pattern. No solvent experiences a seventh contact. Section 2.4 used equal 4 mL volumes and 0.4 mmol/L Nd. Scaling both phases to 1 L is a bookkeeping assumption. The example sets organic loss to 2% per reuse, fresh organic to USD 5/L and an additional wash to USD 0.50 per reuse. These are hypothetical inputs.

| Residual availability | Replace after | Strip recovery | Fresh organic | Partial USD/mmol | Meets 80% |
| --- | ---: | ---: | ---: | ---: | --- |
| 0% | 5 | 80.89% | 12.96 L | 4.574 | Yes |
| 0% | 6 | 79.18% | 11.00 L | 4.210 | No |
| 100% | 5 | 93.59% | 12.96 L | 3.953 | Yes |
| 100% | 6 | 92.63% | 11.00 L | 3.598 | Yes |

At full availability, five uses give higher recovery while six cost less per mmol stripped. The app minimises the partial unit cost among eligible schedules. A stricter recovery target can change that choice. The cost excludes acid, waste treatment, labour, utilities, salvage and downstream purification.

## Reconstruct Fig. 7a

Zhang et al., Journal of Molecular Liquids 418, 126730, page 7, section 3.4, describe six extraction and stripping cycles for lauric acid with P204. They used 1 mol/L HCl for stripping and washed the organic phase before reuse. They discuss partial organic loss as a possible explanation for declining performance. Chemical degradation and loss rates cannot be identified from these efficiencies alone.

Read the original embedded 1772 × 719 image from the article PDF, origin at top left, without resizing. At each recorded x coordinate, take the first bar row below the top axis where the absolute red–blue channel difference exceeds 30. The common zero is y = 596. The left extraction axis reaches 100% at y = 129 and the right stripping axis reaches 100% at y = 82. Divide 596 minus the respective bar y by 467 or 514 to get fractions. The values are approximate. The 99.6% and 77.2% screening pair is a separate result.

For a one-pixel sensitivity test, shift each top up or down by one row with the axes fixed. This does not quantify uncertainty in axis placement, experimental scatter or the solvent mechanism. The source loading discussion gives 3 mmol/L P204 and 12.589 mmol/L Nd. Their quotient in that order is 0.238, while the inverse is about 4.196. Obtain clarification before imposing a stoichiometric capacity limit.

## Model and test

For use i, let E and S be the chart fractions, B the opening Nd stock, L the solvent loss fraction and A the fraction still available in the retained solvent.

1. Loaded Nd is B + 0.4 E mmol. Raffinate contains 0.4(1 − E).
2. S times loaded Nd goes to strip. The remainder R stays outside the strip.
3. Closing stock is R(1 − L)A except at replacement, when it is zero. The uncredited stream is R minus closing stock. The next use opens with this closing stock.
4. For N campaigns, fresh organic is N + (60 − N)L litres. The sum of strip, raffinate and uncredited Nd must equal 24 mmol. Each new charge starts empty.

Availability only adds nonnegative contributions to later strips at fixed efficiencies. The interface therefore bisects 0–100% for the minimum A meeting the selected floor. It reports an infeasible target if full availability fails. At six uses and the default floor the central threshold is about 7.0003%, displayed as 7.01% rounded upward. The two pixel shifts give 3.94% and 10.00% after upward rounding.

Run `python reproduce.py` from the project root. The Python verifier follows each incoming parcel through its remaining contacts independently of the JavaScript inventory recursion. Six intervals × four losses × three availabilities × three pixel shifts give 216 cases. Agreement checks the mathematics. Both programs depend on the same approximate figure readings.

## What would establish predictive validity?

Use matched aliquots of a single characterised liquor. Independently repeat entire campaigns and hold back complete campaigns for testing. Record feed and phase volumes, assays before and after stripping, residual Nd after washing, wash losses, make-up quantities, pH, contact conditions and solvent composition. Include blanks and assay uncertainty. Measure the change in solvent composition separately from changes in volume. Verify whether the plotted strip fraction applies to total loading when residual Nd is present.

Before examining the held-out results, specify acceptable closure and prediction errors from assay uncertainty and the economic impact of a wrong replacement choice. Test the predicted cumulative recovery and ranking against measured results. A live process connection, measured cost data and independent campaigns are still required for a validated operational digital twin.
