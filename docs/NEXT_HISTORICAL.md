# Next: historical maps

The owner's next request is to run the same analyses on the **historical** maps (class `H`, 59 images, `kind == "Historical"` in `results/images.csv`).

- Never pool them with modern maps. Compare historical maps only with other historical maps, or present them side by side with the modern results as a separate group.
- `auto2.json` already has centre fits for `H` images; check them by eye, since old maps distort shapes a lot.
- Useful extra codes: rough period/date, map type (T-O, Ptolemaic, portolan, early modern double hemisphere …), centre, orientation (north, south or east up), and which civilisation or tradition made it.
- Repeat the counts by language and region, centre bands, stacks (`stacks.py` with `kind=='Historical'`), neighbour comparisons and reuse.
- Keep the neutral wording from `TERMINOLOGY.md`.
