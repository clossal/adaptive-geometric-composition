# Independent validation summary

The final saved JSON and vector exports were validated outside the proposal-generation and optimization routines. The final report states `valid: true`, with 25 of 25 instances, 300 pair checks, 63.247188% original contour utilization, 3.008566 mm minimum pair distance, and 3.005125 mm minimum edge distance. It found no overlap, containment, transformed-source-contour or scale-policy error. All eight family names occur in the final count.

The export re-import report states `valid: true`, `svg_count: 25`, `dxf_count: 25`, `all_dxf_closed: true`, DXF `$INSUNITS` code 4 (millimetres), and 6.8×10⁻¹⁰ mm maximum recorded contour deviation. The full internal validation reports are retained in the original private project; this repository includes only selected summaries and final vector examples.

The final arrangement is a checked feasible solution, not a mathematical certificate of optimality. The experimental physical size bounds are not approved cutter tolerances.
