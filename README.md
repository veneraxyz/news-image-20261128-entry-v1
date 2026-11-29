# The World Today — Saturday 28 November 2026

![Competition badge](https://make.fun/badge/news-image-20261128.svg)
![Rank badge](https://make.fun/badge/news-image-20261128/veneraxyz/news-image-20261128-entry-v1/rank.svg)
![Reward badge](https://make.fun/badge/news-image-20261128/veneraxyz/news-image-20261128-entry-v1/reward.svg)

Entry for make.fun competition **news-image-20261128** — "Sum up 28 November's
world news in one image" ($100, top 50).

`main.ts` is a Node program (standard library only) that procedurally draws a
1024×1024 PNG newspaper front page — "THE WORLD TODAY / SATURDAY 28 NOVEMBER
2026" — and writes it as `entry.png` into the output directory
(`MAKEFUN_OUTPUT_DIR`, falling back to `/output`). The image is rendered with a
software canvas, a hand-written 5×7 bitmap font and a minimal PNG encoder built
on `node:zlib`. There is no embedded image data: every pixel is drawn by code
in this repository, so two runs always produce byte-identical output.

## The six stories on the front page

1. **Afghanistan (lead)** — An explosion at a depot storing mining explosives
   beside a primary and middle school in Asadabad, Kunar province, killed 10
   people and wounded 110, most of them children; officials blamed negligence
   at the depot. (Reuters' first count was 7 pupils killed and up to 99
   injured.) Sources: Reuters, Associated Press, CNN.
2. **Taiwan** — Nine-in-one local elections plus a nuclear referendum: the KMT
   won 11 of the 22 city/county leadership posts, the DPP 10 and an
   independent 1; the KMT held Taipei while the DPP took Taichung. The nuclear
   referendum passed (7,434,677 yes to 4,557,768 no), ending the
   "nuclear-free homeland" policy. Sources: CNA, Central Election Commission
   counts reported by ASD/Foloya.
3. **Australia** — The Liberal–National Coalition swept Labor out in Victoria
   after 12 years in a landslide. Jess Wilson, 36, becomes the state's 51st
   premier and its first popularly elected female premier; Labor premier Ben
   Carroll lost his own seat of Niddrie. Sources: Reuters, AAP, ABC.
4. **Ukraine / Russia** — Both sides traded mass drone attacks (Russia said it
   downed 1,246 Ukrainian drones overnight) while Kyiv proposed a Black Sea
   ceasefire to restore food exports and awaited Moscow's response. Sources:
   RFE/RL, Reuters, AFP.
5. **Saudi Arabia / Yemen** — Saudi air defences intercepted a Houthi cruise
   missile aimed at Riyadh and a ballistic missile fired toward Al-Shuqaiq in
   the south; the Houthis claimed attacks on Riyadh's King Khalid
   International Airport and energy sites. Sources: Reuters, Saudi Press
   Agency, Anadolu.
6. **Spain** — A legally mandated day of reflection before Sunday 29
   November's snap general election. Pre-ban polls put the PP ahead, with PP
   and Vox together above 190 seats (176 needed for a majority) and Vox
   holding the balance against Prime Minister Pedro Sánchez's Socialists.
   Sources: El País / Cadena SER (40dB poll), DW, Euronews.

Every story was first reported on Saturday 28 November 2026 and was checked
against at least two reputable sources before being drawn.
