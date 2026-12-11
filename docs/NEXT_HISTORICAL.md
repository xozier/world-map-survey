# Next: historical maps

The owner's next request is to run the same analyses on the **historical** maps (class `H`, 59 images, `kind == "Historical"` in `results/images.csv`).

- **Done so far (11 Dec 2026):** a first layout coding of all 59 in `results/historical_layouts.csv` (`layout_group`, `what`, `layout`, `top`), the picture table `results/figures/historical_other_layout_maps_by_language.png`, and chapter 12 of the report. Still open: dates and map types as proper columns, checked centres, stacks, reuse and neighbour comparisons.
- Never pool them with modern maps. Compare historical maps only with other historical maps, or present them side by side with the modern results as a separate group.
- `auto2.json` already has centre fits for `H` images; check them by eye, since old maps distort shapes a lot.
- Useful extra codes: rough period/date, map type (T-O, Ptolemaic, portolan, early modern double hemisphere …), centre, orientation (north, south or east up), and which civilisation or tradition made it.
- Repeat the counts by language and region, centre bands, stacks (`stacks.py` with `kind=='Historical'`), neighbour comparisons and reuse.
- Keep the neutral wording from `TERMINOLOGY.md`.
