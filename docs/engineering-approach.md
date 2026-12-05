# Engineering approach

Start from the physical problem and the original vector contours. Separate mandatory geometry (valid polygons, dimension bounds, 3 mm pair/edge clearance and one container) from optional spatial-distribution preferences. Benchmark established nesting engines on the same fixed inventory, then check their outputs independently rather than equating engine success with manufacturing validity.

The family-guided OpenNest experiment was a small, separate customization: family-aware placement guidance and a bounded rearrangement pass around existing collision machinery. It improved certain repeated-family concentration descriptors but did not change occupied area, as fixed inventory and dimensions make that area invariant.

Adaptive composition is a different formulation. It evaluates available family, permitted size, pose and residual opportunity together. A geometry-driven generator found a rattle insertion missed by coarse size/center sampling. Subsequent joint refinement changed seven neighboring products' translation, rotation and uniform proportional scale, preserving the other 18 saved instances and revalidating the complete layout. The progression is evidence for these *specific* bounded improvements, not a general solver superiority claim.

The public repository intentionally omits the private solver, experimental logs, vendor raw output and operational application code. Its examples are saved results, not an executable optimizer.
