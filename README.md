# How the world draws the world

What does a "world map" look like depending on the language you search in? We ran one Google Images search for "world map" in **163 languages** (10–11 Dec 2026), kept the top 18 results each (2,934 images), coded every image by hand, and measured where each whole-world map is centred.

**Report:** https://xozier.github.io/world-map-survey/ · **All thumbnails:** [gallery.html](https://xozier.github.io/world-map-survey/gallery.html) · **Agents:** start with [AGENTS.md](AGENTS.md)

## Headlines
- 89% of whole-world maps use the **Greenwich layout** (Europe and Africa in the middle, north up), and only 4% are in another layout. That makes it the most common layout in this sample, not the correct one.
- The typical Greenwich-layout map is not centred on Greenwich but near 9°E, which puts the map's edge at the Bering Strait.
- **East Asia is the exception.** Most Korean and Japanese results, and a third of Chinese ones, are Pacific-centred, all at about the same meridian (~151°E). It is a shared regional layout, not each country centring on itself.
- Russian-language maps are centred about 30° further east (~39°E), and that map family is copied across post-Soviet languages.
- Weighted by population, 11% of maps people see are in another layout. Once East Asia is removed, GDP, OECD membership and number of speakers predict nothing.
- One map in three also turns up in another language's results.

More in [docs/FINDINGS.md](docs/FINDINGS.md).

## What's here
| path | contents |
|---|---|
| `results/` | analysis-ready CSV/JSON, 37 stacked-map images, examples, coding contact sheets |
| `docs/` | method, findings, data dictionary, coding scheme, terminology, next steps |
| `pipeline/` | Python scripts, intermediate files and all 2,934 thumbnails; re-runnable |
| `report/` | the Claude artifact version of the report and a local test harness |
| `index.html`, `gallery.html`, `assets/` | this site |
| `manifest.json`, `llms.txt` | machine-readable index for agents |

## Caveats
One search per language, from one place (Korea), at one time. Thumbnails only. Coded by one coder (Claude). Four searches asked for kids' or classroom maps. The thumbnails belong to their original publishers and are included for research and reproducibility; each one links to its source page in `results/images.csv`.

Historical maps (59) are kept apart. Their layouts are coded in `results/historical_layouts.csv`; 22 are in layouts other than north-up with Europe in the middle, and have their own picture table and report chapter.
