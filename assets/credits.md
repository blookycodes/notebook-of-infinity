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

Format: PNG with transparent background. Each frame is 312 x 341 px, the figure from the waist up. `ramanujan.png` and `hardy.png` are 3 x 3 sprite sheets of nine frames (936 x 1023 px in total), read left to right, top to bottom. `player.png` is a single 312 x 341 px frame.

| File | Character |
| --- | --- |
| `assets/ramanujan.png` | Srinivasa Ramanujan (early 1900s Indian mathematician, shown as an adult) |
| `assets/hardy.png` | G. H. Hardy (English mathematician, early 1900s) |
| `assets/player.png` | The player, a modern student reading the notebook (neutral, not tied to a specific gender) |

## Notes

- Keep file names exactly as listed; the paths are set in `js/assets.js`.
- Use appropriate, non-misleading depictions of historical people.
