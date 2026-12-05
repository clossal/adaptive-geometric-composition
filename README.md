# Adaptive Geometric Composition

![Final adaptive composition in the illustrative 3D presentation](assets/cover.png)

An independent computational-geometry project inspired by arranging irregular physical products in a fixed gift box. The cookie silhouettes are the application example; the engineering problem is to select, size, orient and place irregular contours while respecting physical dimensions and clearance. This is a research prototype, not a completed client contract or deployed manufacturing product.

The [38-second demonstration](assets/demonstration.mp4) and [interactive comparison](viewer/) reconstruct **saved validated arrangements**. Entrance and between-result animations are illustrative, not a live solver replay; interpolated frames are not independently clearance-validated.

## Engineering problem

The demonstrated container is **300 × 200 mm**. Pairwise contour clearance and boundary clearance are each at least **3 mm**. The eight programmatically constructed product-family contours are rotated and translated; adaptive runs also use family-specific experimental bounds on uniform proportional scale. Original contour identity, valid polygons, containment and dimensional compliance are checked independently after optimization. No contour deformation is used in these published results.

Conventional fixed-inventory nesting asks where a prescribed set of 22 fixed-size shapes should go. Adaptive composition also chooses how many instances of each family to use and their permitted physical sizes. These are different optimization problems, so a higher adaptive utilization is **not** evidence that it outperforms a commercial fixed-inventory engine on identical inputs.

## Engine benchmarks and investigation

| Saved result | Inventory | Placed | Contour utilization | Minimum pair / edge gap | Recorded time |
| --- | --- | ---: | ---: | ---: | ---: |
| OpenNest Collision | Fixed, original dimensions | 22/22 | 58.9691% | 3.007 / 3.011 mm | 14.84 s in commercial comparison record |
| GoNesting, AI Smart Rotation | Same fixed inventory | 22/22 | 58.9691% | 3.001 / 3.001 mm | 23 s, vendor-reported |
| Customized Collision, later family-interleaved variant | Same fixed inventory | 22/22 | 58.9691% | 3.005 / 3.013 mm | 15.62 s |

The earlier customized layout shown in the comparison animation is a **different saved variant** from the later family-interleaved result in the table. Its independent validation reports 22/22 placed, 58.9691% utilization, 3.016 / 3.006 mm minimum pair/edge gaps and 14.81 s in its placement record. See [methodology](benchmarks/methodology.md) and [machine-readable summary](benchmarks/results.json).

![Four saved benchmark arrangements at a common visual scale](assets/benchmark-comparison.png)

All complete fixed-size layouts have identical contour area, hence identical utilization. The later family-interleaved customization reduced one experimental measure of close same-family pairs from 13 in the archived Collision layout and 23 in GoNesting to 10; a 40 mm regional family-divergence descriptor fell from 0.387 and 0.445 respectively to 0.276. GoNesting had better coarse six-cell occupied-area balance than that custom variant. These metrics describe trade-offs, not universal aesthetic quality.

The investigation found that valid conventional nesting may cluster repeated families. The original Collision engine sorts by geometric size and favors leftward construction and compaction; varying input order alone did not reliably provide the desired spatial distribution. In a separate, clearly attributed build, family IDs influenced initial placement guidance and a bounded placement post-pass while the existing collision machinery remained in use. This customization did not change the fixed inventory's total area.

For adaptive runs, a large raw empty region was not necessarily usable by an allowed cookie. Shape family, position, rotation and physical size had to be evaluated together. Geometry-driven opportunity discovery found an extra right-side insertion. Joint local refinement subsequently reconsidered seven neighboring products together, rather than ranking each insertion only by its immediate area. This was a bounded local result, not a global optimum.

## Adaptive result

| Saved stage | Products | Contour utilization |
| --- | ---: | ---: |
| Initial adaptive composition | 24 | 59.8141% |
| Geometry-driven insertion | 25 | 60.7755% |
| Joint neighborhood refinement | 25 | 63.2472% |

The final increase over the initial adaptive layout is **+3.4330 percentage points** (about **5.74% relative**). The final joint refinement contributed **+2.4717 percentage points**. Seven products changed; the other 18 remained at their saved transformations. All eight families are represented. The final independent check measured **3.0086 mm** minimum pair clearance and **3.0051 mm** minimum edge clearance. The commonly displayed 59.81% → 63.25% subtraction yields +3.44 points only because the endpoints are rounded; the unrounded difference rounds to **+3.43 points**.

![Actual saved neighborhood before and after](assets/neighborhood-refinement.png)

## Independent validation and exports

The final 25-product layout passed validity, non-overlap, contour-to-contour distance, box containment, edge-margin, family/instance accounting, permitted dimensional bounds and transformed-source-contour checks. SVG and DXF were re-imported: both contained 25 contours; the DXF uses millimetre units and closed polylines; maximum recorded round-trip contour deviation was below 10⁻⁶ mm. See the [validation summary](benchmarks/validation-summary.md), [SVG](examples/validated-layouts/final-composition.svg) and [DXF](examples/validated-layouts/final-composition.dxf).

![Final validated adaptive composition](assets/final-composition.png)

## Scope and limitations

This is a specific 2D geometric optimization workflow, not a generalized online optimizer. The final composition is feasible and independently validated, **not** proven globally optimal or aesthetically preferred. Family size bounds are experimental, not manufacturing-approved. The public viewer displays saved arrangements only; it does not accept arbitrary user uploads. Controlled contour deformation and a complete semantic anchor/support/filler system are not demonstrated here. GoNesting's free-plan AI Smart Rotation is not unrestricted rotation. Recorded commercial and local runtimes are not matched CPU benchmarks.

## Technology and attribution

Geometry and independent validation use Python, Shapely and NumPy; vector export uses SVG and `ezdxf`. The interactive reconstruction uses [Three.js](https://threejs.org/) under MIT terms. The fixed-inventory research benchmark uses [COMPAS Nest / OpenNest](https://github.com/petrasvestartas/compas_nest); the clearly separated family-guided modification builds on that existing engine. [GoNesting](https://gonesting.com/) was evaluated as a commercial comparison, not developed by this project. No commercial engine code is included. See [third-party notices](THIRD_PARTY_NOTICES.md).

