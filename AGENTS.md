# AGENTS.md: World map survey

Read this first. It tells an agent what this project is, where everything lives, and the rules that must not be broken when extending it.

## What this project is

We ran one Google Images search for "world map" in each of **163 languages**, kept the **top 18 thumbnails** per search (2,934 images), and coded every image by hand. We then measured where each whole-world map is centred and analysed which languages show maps that are not in the usual Greenwich layout.

- Searches were done on 10–11 Dec 2026 from a browser in Korea, using each language's own word for "world map" and the matching Google country domain.
- The owner is Zahra (SNU). Final report: a Claude "Data" artifact, "How the world draws the world" (slug `b787a173-5dba-4a8e-9665-2f6d3f65c672`). `report/` holds a copy of its files.
- The 59 historical maps (class `H`) have a first layout coding in `results/historical_layouts.csv` and their own picture table and report chapter. The fuller historical analysis is still open; see `docs/NEXT_HISTORICAL.md`.

## Hard rules (from the owner)

1. **Exclude partial maps** (class `P`) from every analysis: zoomed maps, single regions, globes, single hemispheres. Only whole-world maps count.
2. **Never compare historical maps (`H`) with modern maps.** They are kept aside for their own analysis.
3. **Terminology is neutral.** Say **"Greenwich layout"** for the usual map, **"other layout"** for anything else, **"south-up"** (not "upside-down") and **"Russian-centred"** (not "east of Europe"). Do not call any map "standard", "normal" or "correct". Variable names in the code (`nonstd_strict`, `nonstandard`, `eurasia_shift`) predate this rule and are kept for compatibility. See `docs/TERMINOLOGY.md`.
4. Four searches asked for kids' or classroom maps directly: English (US), English (Canada), Arabic (Egypt) and Spanish (Mexico). Exclude them from any analysis of kids' maps.

## Live site

- Report: https://xozier.github.io/world-map-survey/ (`index.html`, standalone). It is the narrative version, rewritten on 11 Dec 2026 for general readers: 15 chapters, each titled with its finding. It runs on `assets/core.js` + `assets/charts.js` (shared with the Claude artifact, with a small stand-in for the dashboard runtime) plus `assets/story.js` (the re-centrable world map, the centre chart, the tile grid and the picture grids).
- Every thumbnail, by language: https://xozier.github.io/world-map-survey/gallery.html (anchor `#i{id}` per image, `#l{lang_id}` per language)
- Machine-readable index of every file: `manifest.json`; short summary for LLMs: `llms.txt`
- Raw files: `https://xozier.github.io/world-map-survey/<path>` or `https://raw.githubusercontent.com/xozier/world-map-survey/main/<path>`

## Folder map

```
AGENTS.md                 this file
README.md                 human overview
docs/
  DATA_DICTIONARY.md      every column of results/*.csv and pipeline/*.json
  CODING_SCHEME.md        the hand-coding grammar in pipeline/codes.txt
  METHOD.md               how searching, coding, centre measurement and stats were done
  FINDINGS.md             all headline numbers
  TERMINOLOGY.md          wording rules and the band definitions
  NEXT_HISTORICAL.md      plan for the historical-maps follow-up
results/                  final, analysis-ready outputs (start here for analysis)
  images.csv              one row per image (2,934)
  historical_layouts.csv  hand-coded layout of the 59 historical maps (other layout / Greenwich-like / not a whole-world map)
  langs.csv               one row per language search (163)
  stats.json              weighted shares, correlations, neighbour tests, reuse ({rows:[{group,metric,value,n,note}]})
  models.json             logistic regression odds ratios ({rows:[...]})
  figures/stacks/         37 "maps stacked on top of each other" images + index.json (title, n)
  figures/examples/       side-by-side triptychs and colour overlays
  figures/coding_sheets/  contact sheets used while hand-coding (s00–s54)
  figures/other_layout_maps_by_language.png              picture table: the 57 modern maps in other layouts
  figures/historical_other_layout_maps_by_language.png   picture table: the 22 historical maps in other layouts (kept separate)
index.html, gallery.html  the public site (report + thumbnail gallery)
assets/                   d3, core.js, charts.js, story.js and world.json (country outlines) used by index.html
manifest.json, llms.txt   machine-readable file index and LLM summary
report/                   the Claude-artifact copy of the report (HTML + JS) and a local test harness
pipeline/                 the working directory: scripts, intermediates, thumbnails
  thumbs/NNN_JJ.jpg|png   2,934 thumbnails; NNN = language index i, JJ = rank j (0-based)
```

## Join keys

- An image's `id` is `"{i}.{j}"`: language index `i` (0–162) and 0-based rank `j` (0–17). In `results/images.csv`, `rank` = j + 1.
- `results/images.csv.lang_id` matches `results/langs.csv.lang_id`.
- The thumbnail file is `pipeline/thumbs/{i:03d}_{j:02d}.jpg` (a few are `.png`; check `pipeline/meta.json` → `file`).
- **Read `id` as a string** (`dtype={'id':str}`). As a float, "0.10" becomes "0.1" and collides with another image.
- In the CSVs the continent code for North America is **`NAM`**, not `NA`, because pandas reads `NA` as missing.

## Re-running the pipeline

Run from inside `pipeline/` (all paths are relative). Python 3 with numpy, pandas, scipy, statsmodels and Pillow.

```
python build.py        # meta.json + codes.txt + auto.json -> rows.json
python runall2.py      # est2.estimate on every W/H image -> auto2.json  (slow; 2 processes)
python dataset.py      # rows + auto2 + verdict + overrides -> images.json, langs.json
python dups.py         # perceptual-hash duplicates -> dup_cluster, dup_langs in images.json
python stats.py        # headline stats + GLMs -> stats.json (saved here as stats_raw.json), langs.csv
python neighbors.py    # neighbour-group centre tests -> neighbors.json
python extra.py        # localness etc. -> extra.json, langs.csv
python report_data.py  # -> out/images.csv, out/langs.csv, out/stats.json
python stacks.py       # -> stacks/*.jpg + stacks/index.json
python triptych.py; python composite.py; python overlay.py   # example figures
python picture_tables.py   # the two picture tables (needs Chrome; set CHROME=/path if it is not found)
python world_json.py       # ../assets/world.json for the report's maps
```

The figure scripts write straight into `../results/figures/`. Fonts come from `fonts.py` (DejaVu, system copy or the one bundled with matplotlib).

- `est.py` and `runall.py` hold the first centre estimator. Its `water_mask`/`box` helpers are still imported, but `est2.py` is the one in use.
- `report_data.py` writes metric names with the old wording ("non-standard"). `results/stats.json` is the same file with the neutral names; the report looks rows up by those names.
- `results/models.json` is a reformatted copy of the `models` block in `pipeline/stats_raw.json`.
- The raw 139 MB browser dump of the searches is not included. Its contents are `pipeline/meta.json` (metadata) and `pipeline/thumbs/` (images).

## Gotchas

- Measured centres are accurate to about ±10°. Cropped posters and kids' puzzle maps used to read 20–30° too far east. Fixes for this are in `dataset.py`: a manual-band consistency check, the `bad` list from `verdict.txt`, and per-image overrides.
- Russian-format maps span more than 360° (Alaska appears at both edges). They genuinely centre at about 40–45°E; this was checked by eye with overlays.
- Only 838 of the 1,439 whole-world maps have a measured `centre_lon`. The rest have a hand-coded band only, or none.
- 25 languages returned no whole-world map at all. Shares for languages with fewer than 5 whole-world maps are noisy, so most analyses filter to `n_world >= 5`.

## Report (artifact) notes

`report/` is the older, dashboard-style version that the Claude artifact shows. It has not been restructured to match `index.html`, and the images stored with the artifact still carry their old burned-in titles; only the chart labels in `report/charts.js` were updated. `index.html` is not generated: edit it by hand.

The report is a Claude Data artifact: `files/index.html`, `files/core.js` (helpers and `dash.calc` derived tables) and `files/charts.js` (drawings). Datasets `langs`, `images`, `stats` and `models` point at the uploaded blobs. `report/blobs.json` maps the figure filenames to their blob ids. To check the page offline, run `python report/shot.py` (Playwright + Chromium). It loads `report/mock.html`, which fakes the `dash` API.
