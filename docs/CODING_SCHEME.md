# Hand-coding scheme (`pipeline/codes.txt`)

Each line is one language search: `i: c0 c1 … c17`, where `i` is the language index and `c0`–`c17` code the thumbnails in rank order.

A token is `CLASS[flags][:band]`:

| class | meaning | n |
|---|---|---|
| `W` | whole modern world map (the only class analysed) | 1,439 |
| `P` | partial: zoomed, one region or country, a globe or a single hemisphere (**always excluded**) | 716 |
| `H` | historical map no longer in use (**kept apart**; next report) | 59 |
| `X` | not a map (flag, photo, text, unrelated) | 720 |
| `W?` | probably whole-world, unsure; treated as `W` | 2 |

Flags come after the class:

| flag | meaning |
|---|---|
| `k` | made for children |
| `x` | projection comparison (Mercator vs true size) |
| `q` | equal-area projection (Equal Earth, Gall–Peters …) |
| `c` | cartogram |
| `o` | ocean- or pole-centred |
| `d` | two hemispheres side by side |
| `v` | vertical (north at the left or right) |

The band after the colon is the centre judged by eye: `g` Greenwich, `p` Pacific, `e` east of Europe (Russian-centred), `a` Americas. If a `W` token has no band, it relies on the measured centre only.

Examples: `Wk:p` is a kids' Pacific-centred world map; `Wx:g` is a Mercator-comparison graphic centred on Greenwich.

Two fixes were applied after coding: tokens (34,3) and (47,12) were recoded to `P`. `dataset.py` also overrides the hand band in a few cases where outline checks showed it was wrong (`55.0`, `39.0` are Pacific).
