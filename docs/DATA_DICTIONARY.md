# Data dictionary

Empty cells mean "not applicable" or "not measured". Booleans are stored as 0/1.

## results/images.csv: one row per image (2,934)

| column | meaning |
|---|---|
| id | `"i.j"` as a string: language index i, 0-based rank j |
| lang_id | language index i (joins to langs.csv) |
| language, region | the search language and its region (16 regions; see langs.csv) |
| rank | position in the results, 1–18 |
| kind | `World map` (whole modern world), `Partial or zoomed`, `Historical`, `Not a map` |
| centre_band | `Greenwich` (30°W–38°E), `Eurasia-shifted` (= Russian-centred, 38–75°E), `Pacific` (120°E–150°W), `Americas`; empty if neither measured nor hand-coded. (Asia band 75–120°E is defined but has no maps.) |
| centre_lon | measured centre meridian in degrees (−180..180); only for confident outline fits that agree with the hand code |
| south_up | 1 if south is at the top |
| special | `projection comparison`, `equal-area`, `cartogram`, `ocean/polar`, `two hemispheres`, `vertical`, or empty |
| kids | 1 if made for children (cartoon, puzzle, animals, classroom poster) |
| nonstandard | 1 = **other layout** (strict): band Pacific/Americas/Asia, or south-up, ocean/polar, or vertical. Old variable name kept. |
| nonstandard_broad | strict, plus cartogram, equal-area or projection comparison |
| eurasia_shift | 1 = Russian-centred (38–75°E) |
| langs_sharing_image | how many languages' results contained the same image (perceptual hash) |
| image_group | duplicate-cluster id (same id = same picture) |
| continent | `AS` `EU` `AF` `NAM` `SA` `OC` (of the search country) |
| oecd | 1 if the search country is one of the 38 OECD members |
| status | `national` or `minority` (regional, minority or indigenous language) |
| script | writing system of the language |
| home_lon | longitude of the search country's centroid |
| centre_minus_home | angular distance (0–180°) between centre_lon and home_lon |
| fit_projection | outline that fitted best: `Mercator-like`, `Oval (Robinson-like)`, `Rectangular (equirect./Miller)` |
| source_type | `Wikipedia`, `Shop`, `Stock/Pinterest`, `Education`, `News`, `Social/forum`, `Other` (from the page domain) |
| source_domain, source_page | the page the thumbnail came from |

## results/historical_layouts.csv: one row per historical map (59)

Coded by eye from the thumbnails on 11 Dec 2026. Historical maps are never pooled with modern ones.

| column | meaning |
|---|---|
| id, lang_id, language, region, rank | as in images.csv |
| layout_group | `other layout` (22), `Greenwich-like` (27: north at the top with Europe, the Atlantic or the Old World in the middle) or `not a whole-world map` (10: fragments, details, regional maps, sky charts) |
| what | which map it is, as far as it could be identified |
| layout | how it is laid out, in words |
| top | which direction is at the top: `north`, `south`, `east`, or empty |
| source_domain, source_page | as in images.csv |

## results/langs.csv: one row per search (163)

| column | meaning |
|---|---|
| lang_id, language, region | index, name, region |
| query | the exact search text |
| google_country | Google country code used (`gl`) |
| country, continent, subregion | search country |
| oecd, status, script | as above |
| speakers_m | approximate speakers, millions (first plus second language; rounded estimates) |
| pop, gdp_usd, gdp_pc | World Bank population, GDP (current US$) and GDP per person; Taiwan and the Cook Islands filled in by hand |
| home_lon | country centroid longitude |
| n_results | images saved (normally 18) |
| n_world, n_partial, n_hist, n_nonmap | counts by kind |
| n_nonstd_strict, n_nonstd_broad | other-layout maps (strict and broad definitions) |
| n_pacific, n_eurasia, n_southup, n_kids, n_kids_nonstd | counts among whole-world maps |
| first_nonstd_rank | rank of the first other-layout map |
| median_centre | median measured centre of the language's world maps |
| local_share | share of the language's world maps found in no other language's results |

## results/stats.json

`{rows:[{group, metric, value, n, note}]}`. Groups: `Weighted shares`, `Rank correlations` (value = Spearman r, note = p), `Neighbour comparisons (Mann–Whitney on map centres)` (value = p, n = "a vs b" maps, note = medians), `Self-centring`, `Reuse`, `Position`.

## results/models.json

`{rows:[{model, term, odds_ratio, ci_low, ci_high, p_value, n_languages, n_maps}]}`. Binomial GLMs on languages with ≥5 whole-world maps (successes = other-layout maps), with HC1 robust errors. Terms: `log10_speakers`, `log10_gdp`, `log10_gdp_pc`, `oecd_member`, `national_language`, `asia`. Models: one factor at a time; all together; all together with East Asia removed.

## pipeline intermediates

- **meta.json**: per image `{i, j, reg, lang, hl, gl, q, alt, lpage, w, h, file}`. `hl` is the interface language, `gl` the country, `q` the query, `alt` Google's alt text, `lpage` the source page.
- **codes.txt**: hand codes, one line per language `i: c0 … c17`; see `CODING_SCHEME.md`.
- **rows.json**: meta + parsed codes (`cls`, `flags`, `band_manual`) + first-estimator results (`auto_*`).
- **auto2.json**: est2 results for W/H images: `ok`, `r` (correlation), `c` (centre), `flip` (south-up), `proj`, `top`/`bot` (latitude range of the fit), `alt_r`, `box` (map frame in pixels), `id`.
- **verdict.txt**: `id ok|bad` from visual checks of auto fits; `bad` fits are discarded.
- **images.json / langs.json**: the main analysis tables before CSV export (fields as above, short names: `cls`, `band`, `centre`, `centre_src` auto/manual/override, `fit`, `nonstd_strict`, `dup_cluster`, `dup_langs`).
- **neighbors.json, extra.json, stats_raw.json**: outputs of `neighbors.py`, `extra.py` and `stats.py`.
- **data/**: `gdp.csv`, `population.csv`, `country-codes.csv` (World Bank / datasets), `countries-110m.json` (Natural Earth land outlines), `queries.csv` (the query list; 163 of its 164 rows were used, Antarctica dropped).
