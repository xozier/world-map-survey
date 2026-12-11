# Findings (modern whole-world maps only)

## Sample
- 163 searches × 18 results = 2,934 images: 1,439 whole-world, 716 partial (excluded), 59 historical (set aside), 720 not maps.
- 138 languages had at least one whole-world map, 106 had at least 5, and 25 had none.
- National languages: 61% of results were whole-world maps; minority languages: 30%.
- 838 maps have a measured centre (±10°).

## Where maps are centred
- Greenwich layout 1,274 · Russian-centred 60 · Pacific 51 · Americas 1 · unknown 53.
- Other layouts (strict): 57 maps = **4.0%** of whole-world maps (broad: 7.5%). They appear in **22 languages** (56 with the broad definition).
- Weighted shares: by country population **11.4%**, by speakers 5.6%, plain average over languages 3.5%. Outside East Asia: 1.5%.
- East Asian Pacific maps cluster at a median of **151°E**: Korea 150, China 151, Taiwan 151, Japan ~152. These are not significantly different (Mann–Whitney), so it is a shared regional layout, not each country centring on itself.
- Japanese 14/17, Korean 11/14, Chinese (Traditional) 6/17 and Chinese (Simplified) 6/16 whole-world maps are in other layouts.
- Russian maps centre at a median of **39°E** vs German 8°E (p = 0.004); Kazakh vs German p = 0.007. The Russian map family is copied across post-Soviet languages.
- English-speaking countries (US, UK, Australia) all use the Greenwich layout (~8–12°E). So do Spain, Latin America, India and Brazil; no significant differences.
- Only 2 south-up maps (Malayalam, Kazakh). One Americas-centred map (Korean).
- Other-layout maps outside East Asia: Gujarati, Malayalam, Kazakh, Arabic, Turkish, Catalan, Luxembourgish, Moroccan Arabic.
- Within the Greenwich layout the measured centres have a median of **9°E**, and 75% are east of 0° (759 measured maps; bumps at 0° and at 10–14°E). A map centred near 10°E has its edge near 170°W, the Bering Strait. Pacific maps centred at 151°E have their edge near 29°W, in the mid-Atlantic. Interpretation: the cut is chosen, not the centre.
- Russian-centred maps (60, band median 42°E) appear in 19 languages: 15 former-Soviet languages, Mongolian, and single strays in Cebuano, Macedonian and Malagasy. Kyrgyz 7/11, Azerbaijani 6/15, Uzbek 6/12, Russian 6/13.
- No country's results centre on itself: English (US) 18/18 and English (Australia) 16/16 whole-world maps are in the Greenwich layout. The only Americas-centred map came up in Korean.
- Self-centring: the median distance from a map's centre to the searcher's country is 30°, but to Greenwich only 7°. Maps mostly don't follow the searcher.

## Predictors (binomial GLMs, languages with ≥5 world maps)
- One factor at a time: speakers OR 2.1, GDP OR 3.7, in Asia OR 17 (all p < 0.001). GDP per person, OECD membership and national status are not significant.
- All together: Asia OR 58, GDP OR 4.2, OECD OR 5.9, national OR 3.6.
- **With East Asia removed nothing is significant** (GDP p = 0.06, OECD p = 0.07). The pattern is regional, not economic.
- Spearman across languages: GDP vs other-layout share r = 0.29; GDP vs kids' share r = 0.38; speakers vs world maps found r = 0.47.

## Other patterns
- Result position: the share of other layouts barely changes with rank (2–6%); the first one appears at a median rank of 11.5.
- Kids' maps: 225 in total (including 4 kids' queries). 22% of world maps in OECD countries vs 11% elsewhere (17% vs 9% with the four kids' queries left out). In East Asia, 64% of kids' maps are Pacific-centred vs 43% of other maps.
- Size-debate maps: 51 in total. Share is highest in Africa (13 of 130, 10%), against 3.8% in Asia and 2.7% in Europe. Finnish has the most (4).
- The first result is a whole-world map 63% of the time, against 45–54% at later positions. In 7 languages none of the 18 results was a map of any kind.
- Reuse: 32.9% of world maps also appear in another language; 1,113 distinct images; the median language has 75% of its maps found nowhere else.
- Projection shapes among measured maps: Mercator-like 388, oval 316, rectangular 134.

## Historical maps (kept apart; never compared with modern maps)
- 59 historical maps in 35 languages. Layouts were coded by eye from thumbnails in `results/historical_layouts.csv`.
- 22 (in 14 languages) are in another layout: east at the top (al-Kashgari's map ×5 in Kyrgyz and Uyghur, Hereford Mappa Mundi ×2, a T-O map, an Aztec cosmogram), south at the top (al-Idrisi, Fra Mauro details ×3), Pacific-centred (Kunyu Wanguo Quantu, an East Asian wall map, the Hawaiian Palapala Honua of 1839 ×2), Americas-centred (2), and schematic or cosmological pictures (T-O diagram, Babylonian tablet, Mapuche kultrun).
- 27 have north at the top with Europe, the Atlantic or the Old World in the middle (Ortelius, double-hemisphere maps, Ptolemaic maps). 10 are not whole-world maps (fragments such as the Piri Reis map, details, regional maps, a sky chart).
- Small languages often return maps from their own tradition (Uyghur and Kyrgyz: al-Kashgari; Hawaiian: Palapala Honua; Nahuatl; Mapudungun).
