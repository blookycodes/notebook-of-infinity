# Required assets

The game references these files from the `assets/` folder. Until they are uploaded, the game still works: a missing background shows a coloured gradient, and a missing portrait shows a coloured circle with the speaker's initial. The browser console will show 404 messages for the missing files until they are added.

No sprites, sprite sheets, icons, or audio files are required. All puzzles and interface elements are drawn with HTML and CSS.

## Backgrounds (5)

Format: JPG, 1344 x 768 px, under 300 KB, landscape.

| File | Scene |
| --- | --- |
| `assets/office.jpg` | Madras Port Trust office, 1912 (desk, ledgers, window light) |
| `assets/library.jpg` | Trinity College library, Cambridge, 1914 (tall shelves, reading desks) |
| `assets/infinity.jpg` | The Study of Infinity (abstract night sky with fine mathematical lines) |
| `assets/hospital.jpg` | Putney hospital, 1918 (ward room, window, soft daylight) |
| `assets/vault.jpg` | The final vault (stone walls, iron door, dim lamp) |

## Portraits (3)

Format: PNG with transparent background, the figure from the waist up, roughly 312 x 341 px. Each portrait is currently a single image (`cols: 1, rows: 1` in `js/assets.js`) and is scaled to fit the portrait box without stretching. If a multi-frame sprite sheet is uploaded later, set its `cols` and `rows` in `js/assets.js` to match.

| File | Character |
| --- | --- |
| `assets/ramanujan.png` | Srinivasa Ramanujan (early 1900s Indian mathematician, shown as an adult) |
| `assets/hardy.png` | G. H. Hardy (English mathematician, early 1900s) |
| `assets/player.png` | The player, a modern student reading the notebook (neutral, not tied to a specific gender) |

## Notes

- Keep file names exactly as listed; the paths are set in `js/assets.js`.
- Use appropriate, non-misleading depictions of historical people.

## Fonts

- `assets/fonts/montserrat-latin-variable.woff2`: Montserrat by Julieta Ulanovsky and the Montserrat Project Authors, licensed under the SIL Open Font License 1.1 (`assets/fonts/Montserrat-OFL.txt`). It is bundled locally and used for all headings.
- Body text uses Helvetica Neue, a system font that is not bundled. Devices without it fall back to Helvetica, then Arial.
