# Method

1. **Searching.** For each of 163 languages: Google Images search for the local word for "world map", with interface language `hl` and country `gl` set (e.g. Korean in KR). Run on 10–11 Dec 2026 from a browser in Korea. The top 18 thumbnails and their source pages were saved (`pipeline/meta.json`, `pipeline/thumbs/`). Queries are in `pipeline/data/queries.csv`; Chile and Morocco used plain terms, and Antarctica was dropped.
2. **Coding.** Every image was coded by eye using contact sheets (`results/figures/coding_sheets/`); see `CODING_SCHEME.md`. One coder (Claude), no second rater.
3. **Centre measurement** (`est2.py`). Detect water by colour, crop the map frame, then correlate it with land templates rendered from Natural Earth 110m in Mercator, equirectangular and Robinson projections. The search covers centres in 2° steps (refined to 1°), latitude ranges, mirroring for south-up maps, and crops. A fit is accepted if r ≥ 0.5, it is not on the `verdict.txt` bad list, and it agrees with the hand-coded band. Accuracy is about ±10°.
4. **Bands.** Greenwich −30 ≤ c < 38; Russian-centred 38–75; Asia 75–120; Pacific ≥ 120 or < −150; Americas otherwise.
5. **Duplicates.** 12×12 difference hash, Hamming distance ≤ 10, union-find into `image_group`.
6. **Country data.** World Bank GDP and population; OECD = 38 members; approximate speaker counts; country centroid longitudes from Natural Earth.
7. **Statistics.** statsmodels binomial GLMs with HC1 errors; Spearman correlations; Mann–Whitney tests on centres between neighbours; population- and speaker-weighted shares.
8. **Stacks** (`stacks.py`). Each measured map is cropped to its frame, resized to 480×240 without re-aligning, and averaged ("as printed"). Comparison stacks give each group its own colour.

9. **Picture tables** (`picture_tables.py`). One for modern maps in other layouts and a separate one for historical maps, laid out as HTML and photographed with headless Chrome.
10. **Historical layouts.** The 59 historical maps were sorted by eye into other layout, Greenwich-like, or not a whole-world map (`results/historical_layouts.csv`).

**Limits:** one query, one time, one location; thumbnails only; one coder; four searches asked for kids' or classroom maps; small languages have very few maps.
