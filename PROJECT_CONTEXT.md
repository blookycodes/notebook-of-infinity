# Notebook of Infinity: Project Context

Single source of truth for the whole team. Commit this file to the repo root (as `PROJECT_CONTEXT.md`) so every teammate, and every AI assistant they use, starts from the same information.

## 1. What the project is

**Notebook of Infinity** is a 2D, dialogue-driven (visual-novel style) browser escape room about the mathematician Srinivasa Ramanujan. The player is a young mathematician in 1919 who receives a sealed copy of Ramanujan's notebook. Each locked page is a memory from his life, and Ramanujan guides the player. Five story scenes, four puzzles (one per Ramanujan discovery), four codes, one final door. It runs fully offline in the browser with no database. Progress and a local leaderboard are saved in the browser with `localStorage`.

- **Deadline:** Tuesday 15 December 2026 (buffer day). **Deploy target:** Monday 14 December 2026.
- **Hosting:** Vercel (static site, deployed from the GitHub repo).
- **Tech:** plain HTML, CSS and vanilla JavaScript. No frameworks, no npm, no build step, no CDN links, no external fonts or images. It must also work by double-clicking `index.html`.

## 2. Scenes, puzzles and codes

| Scene | Place | Puzzle key | Ramanujan's work | Code |
|---|---|---|---|---|
| 1 | Madras Port Trust Office, 1912 | `magicSquare` | Date-encoded 4x4 magic square | 139 |
| 2 | Trinity College Library, Cambridge, 1914 | `partitions` | Partition function p(n) | 7 |
| 3 | The Study of Infinity | `nestedRadical` | Nested radical equals 3 | 3 |
| 4 | Putney Hospital, 1918 | `taxicab` | Taxicab number 1729 | 1729 |
| 5 | The Final Vault | final door | Codes entered in order 139, 7, 3, 1729, then an epilogue on his 1914 series for pi | n/a |

### Puzzle specs

**Magic square (Scene 1).** Ramanujan's square, with his birth date 22-12-1887 in the top row. Every row, column and both diagonals add to 139.

```
22  12  18  87
88  17   9  25
10  24  89  16
19  86  23  11
```

Show three blanks: row 2 col 1 (88), row 3 col 4 (16), row 4 col 2 (86). Wrong cells turn red, right cells green. Solved message: "Safe code: 139".

**Partitions (Scene 2).** p(n) counts ways to write n as a sum of positive integers where order does not matter. p(5) = 7: 5, 4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1, 1+1+1+1+1. The player builds arrangements of 5 books; duplicates and reordered duplicates (3+2 and 2+3) are rejected; arrangements not totalling 5 are rejected. Counter shows "Found 4 of 7". Solved message: "Shelf code: 7".

**Nested radical (Scene 3).** sqrt(1 + 2*sqrt(1 + 3*sqrt(1 + 4*sqrt(1 + ...)))) = 3, because n^2 = 1 + (n-1)(n+1). Four stone steps, each with one blank: 3 = sqrt(1 + 2 x ?) answer 4; 4 = sqrt(1 + 3 x ?) answer 5; 5 = sqrt(1 + 4 x ?) answer 6; 6 = sqrt(1 + 5 x ?) answer 7. Solved message: "Staircase code: 3".

**Taxicab (Scene 4).** 1729 = 1^3 + 12^3 = 9^3 + 10^3, the smallest number that is a sum of two cubes in two different ways. Cube buttons 1^3 to 16^3. The player picks two different pairs reaching 1729; reversed pairs (1 and 12 versus 12 and 1) count as the same pair. Solved message: "Door code: 1729". Hint worked example: 4104 = 2^3 + 16^3 = 9^3 + 15^3.

**Epilogue (not a puzzle).** Ramanujan's 1914 series for pi: 1/pi = (2*sqrt(2)/9801) * sum over k of (4k)! (1103 + 26390k) / ((k!)^4 * 396^(4k)). Each term adds about 8 correct digits; the first term alone gives 3.14159273.

## 3. Math concepts (for explaining the project)

1. **Magic squares:** equal sums in every row, column and diagonal. His birthday is in the top row, and the total is 139.
2. **Taxicab numbers:** numbers that are a sum of two cubes in more than one way. 1729 came from a taxi ride with Hardy.
3. **Nested radicals:** an infinite chain of square roots that equals exactly 3.
4. **Integer partitions:** ways to split a number into parts. p(100) = 190,569,292, and Hardy and Ramanujan found a formula to estimate p(n) for large n.
5. **Series for pi (epilogue):** an infinite series that converges very fast; related formulas are used to compute pi to trillions of digits.

## 4. Features

- 3-tier hint system per puzzle (nudge, clue, worked example). Each hint press costs score.
- Timer (pauses when the tab is hidden), score, 1 to 3 stars.
- Autosave and a Continue button.
- Local leaderboard of previous runs on the same browser and device (top 10).
- Notebook viewer for unlocked pages (each with a plain explanation, a real fact, and the code).
- Main menu, How to Play, pause menu, final door, end screen.
- Works on desktop and phone (about 360 px wide).

**Scoring:** score = max(0, round(1000 - seconds/2 - 75 x hints)). Stars: 3 if hints is 2 or fewer, 2 if 5 or fewer, otherwise 1.

**Leaderboard limit (say this to players):** a website cannot read a device's IP address without a server. Scores are tied to this browser on this device, and clearing browser data or using a private window removes them. Saved data belongs to each web address, so preview and production Vercel URLs have separate saves.

## 5. Team, ownership and handoff

| Person | Name | Role | Files owned |
|---|---|---|---|
| A | [name] | Engine lead | `index.html`, `css/style.css`, `js/engine.js`, `js/puzzles/magicSquare.js` |
| B | [name] | Data and state | `js/state.js`, `js/leaderboard.js`, `js/puzzles/taxicab.js` |
| C | [name] | Story and art | `js/assets.js`, `data/story.js`, `data/pages.js`, `js/puzzles/nestedRadical.js`, `assets/` |
| D | [name] | Quality and deploy | `js/puzzles/partitions.js`, `README.md`, test checklist, bug list, deployment |
| Integrator | [name] | Combines all parts | Repo, merges, final playthrough |

Rule: work only in your own files. Each person builds with their own AI assistant from a prompt, tests their part alone, and sends the files to the integrator (or opens a small pull request).

## 6. Schedule (deadline Tue 15 Dec)

| Date | Milestone |
|---|---|
| Mon 7 Dec | Repo created, contracts agreed, everyone starts building |
| Wed 9 Dec | Mid-point check: every part works on its own and is sent in (art by Thu 10) |
| Thu 10 to Fri 11 Dec | Integration, one full playthrough by end of Thursday |
| Sat 12 Dec | Testing. **Feature freeze at night.** Bug fixes only after this |
| Sun 13 Dec | Bug fixes, phone testing |
| Mon 14 Dec | Deploy on Vercel, test the live link, make the offline zip |
| Tue 15 Dec | Buffer only: critical fixes and submission |

**Cut order if time runs short:** sound, bonus content, extra scenes, pi epilogue. Never cut saving, hints or the final door.

## 7. Art direction

5 backgrounds (office, library, infinity, hospital, vault; 1344x768 JPG or WebP under 300 KB) and 3 portraits (ramanujan, hardy, player; 312x341 PNG frames, transparent background; ramanujan and hardy are 3x3 sprite sheets of nine frames, player is a single frame). Use one image tool and one fixed style line in every prompt, for example: "flat 2D illustration, warm lamplight, soft hand-painted look, early 1900s, no text". Reuse the same character description each time. File names are lowercase with no spaces. Keep a credits list and check each tool's licence terms. The game must work with placeholder gradients if images are missing.

## 8. History facts (keep accurate)

Ramanujan was born on 22 December 1887, worked as a clerk at the Madras Port Trust, wrote to G. H. Hardy in 1913, went to Cambridge in 1914, was ill and in hospital in 1918, returned to India in 1919, and died in 1920. The player character and the sealed-notebook framing are fictional and must read as story, not history.

## 9. Folder structure

```
notebook-of-infinity/
|-- index.html
|-- PROJECT_CONTEXT.md
|-- README.md
|-- css/style.css
|-- js/
|   |-- assets.js
|   |-- engine.js
|   |-- state.js
|   |-- leaderboard.js
|   `-- puzzles/  magicSquare.js  taxicab.js  nestedRadical.js  partitions.js
|-- data/  story.js  pages.js
`-- assets/   (images)
```

## 10. Technical contract (all code must follow this exactly)

```text
HARD RULES
==============================================================
1. Plain HTML, CSS and vanilla JavaScript only. No frameworks, npm, build step, CDN links, external fonts or external images. It must work by double-clicking index.html (file://).
2. No ES modules (no import or export). No fetch() of local files. Use plain <script> tags and the one global object Game.
3. Every JavaScript file starts with: window.Game = window.Game || {};
4. Wrap the code of each file in an IIFE so nothing else leaks into the global scope, except what is assigned to Game.
5. Create ONLY the files you own (listed under YOUR TASK). Do not redefine anything owned by someone else.
6. Use ONLY the names in the contract below. Do not invent new global names that other people would need to call.
7. Wrap every localStorage call in try/catch.
8. Comment every function with one short line.
9. Output COMPLETE files only. Never give snippets or write "the rest stays the same". Give each file in its own code block with its exact path as a heading.
10. If the answer is too long for one reply, send the files in order and stop. I will type "next" for the rest.
11. Keep the code simple and readable. Do not add features that are not asked for.

==============================================================
FILES AND OWNERS
==============================================================
index.html (A), css/style.css (A), js/engine.js (A), js/puzzles/magicSquare.js (A)
js/state.js (B), js/leaderboard.js (B), js/puzzles/taxicab.js (B)
js/assets.js (C), data/story.js (C), data/pages.js (C), js/puzzles/nestedRadical.js (C)
js/puzzles/partitions.js (D), README.md (D)

Script load order in index.html (A writes it), with engine.js last:
js/assets.js, data/story.js, data/pages.js, js/state.js, js/leaderboard.js, js/puzzles/magicSquare.js, js/puzzles/taxicab.js, js/puzzles/nestedRadical.js, js/puzzles/partitions.js, js/engine.js
The engine starts the game on DOMContentLoaded by calling Game.engine.start(). All screens render inside <div id="app"></div>.

CSS variables defined by A in css/style.css (everyone may use them with fallbacks, for example var(--accent, #9a5b08)):
--bg, --panel, --ink, --muted, --line, --accent, --accent-ink, --ok, --bad

==============================================================
CONTRACT 1: PUZZLES
==============================================================
Each puzzle file defines:

Game.puzzles.KEY = {
  title: "Short title shown by the engine",
  intro: "One sentence telling the player what to do",
  hints: ["tier 1: a nudge", "tier 2: a stronger clue", "tier 3: a worked example that does not give the final answer"],
  mount: function (container, ctx) { /* build the puzzle UI inside container */ }
};

KEY is one of: magicSquare, taxicab, nestedRadical, partitions.
The engine draws the frame around the puzzle (title, intro, Hint button that reveals the tiers, hint counter, Close button). The puzzle draws ONLY its own interactive area inside container.

ctx has:
  ctx.solve(revealText)  call once when the puzzle is fully correct, for example ctx.solve("Safe code: 139"). The engine shows the code, saves progress, unlocks the notebook page and continues the story.
  ctx.close()            closes the puzzle without solving (the engine already has a Close button, so you rarely need it).

Puzzle rules: show your own wrong-answer messages inside container, never crash, never lock up, be usable with keyboard, work at 360 px wide, never use alert(). Inject your own CSS in a <style> element on first mount, with a unique class prefix (ms-, tx-, nr-, pt-). mount may be called again on the same container, so rebuild everything from scratch each time and keep state inside mount.
To test a puzzle alone, use a page that sets window.Game = {puzzles:{}}, loads your file, and calls Game.puzzles.KEY.mount(document.getElementById("box"), {solve: function(t){alert(t);}, close: function(){}}). Do not include that test page in the files you send back.

==============================================================
CONTRACT 2: STATE AND LEADERBOARD (owner B)
==============================================================
Game.state has these functions:
  newGame(name)     start a fresh game, reset timer and hints, start the timer
  hasSave()         true if a saved game exists
  load()            returns the saved object {line, solved:[], pages:[], hints, seconds, name} or null, and resumes the timer
  save(lineId)      autosave the current dialogue line id plus everything else
  markSolved(key)   record a solved puzzle key
  unlockPage(id)    record an unlocked notebook page id (ids: magicSquare, partitions, nestedRadical, taxicab, pi)
  getSolved()       array of solved puzzle keys
  getPages()        array of unlocked page ids
  addHint()         add 1 to hints used and return the new count
  getHints()        number of hints used
  getSeconds()      elapsed play seconds (excludes time the tab was hidden)
  getName()         player name
  pause() / resume()  pause or resume the timer (the timer also pauses by itself when the tab is hidden)
  finish()          ends the run. score = max(0, round(1000 - seconds/2 - 75*hints)). stars = 3 if hints <= 2, 2 if hints <= 5, otherwise 1. Appends {name, date, seconds, hints, stars, score} to the runs list (keep the best 10 by score), deletes the save, and returns {name, seconds, hints, stars, score, rank} where rank is the 1-based position of this run in the list.
  getRuns()         returns the runs list sorted by score, highest first
  clearRuns()       deletes all saved runs
localStorage keys: "rne_save" (current game) and "rne_runs" (finished runs). Both must work without errors if localStorage is blocked.

Game.leaderboard.show(container, onBack) draws into container: the top 10 runs table (rank, name, score, stars, time, hints, date), a "Clear data" button with an in-page confirmation step (no alert or confirm), a Back button that calls onBack(), and this exact note: "Scores are saved only in this browser on this device. Clearing browser data or using a private window will remove them."

==============================================================
CONTRACT 3: STORY (owner C, data/story.js)
==============================================================
Game.story = {
  start: "m_01",
  lines: {
    "m_01": { scene: 1, sceneLabel: "Madras Port Trust Office, 1912", bg: "office", speaker: "Ramanujan", portrait: "ramanujan", text: "...", next: "m_02" },
    ...
  }
};
Optional fields on a line:
  choices: [{label: "...", next: "line_id"}]   when present, the engine shows choice buttons instead of a Continue button
  puzzle: "magicSquare"    the engine opens that puzzle, and when it is solved the story continues at this line's "next"
  unlock: "pageId"         the engine unlocks that notebook page when the puzzle is solved (or when the line is shown, if the line has no puzzle)
  finalDoor: true          the engine shows the final door with four input boxes; when 139, 7, 3, 1729 are entered correctly in that order, the story continues at "next"
  end: true                the engine shows the end screen after this line (no "next")
Scene order: 1 office (puzzle magicSquare), 2 library (partitions), 3 infinity (nestedRadical), 4 hospital (taxicab), 5 vault (finalDoor, then epilogue lines about the pi series, then end).
bg keys: office, library, infinity, hospital, vault. portrait keys: ramanujan, hardy, player.

==============================================================
CONTRACT 4: PAGES (owner C, data/pages.js)
==============================================================
Game.pages = {
  magicSquare: {title, body, fact, code: "139", scene: 1},
  partitions:  {title, body, fact, code: "7",   scene: 2},
  nestedRadical: {title, body, fact, code: "3", scene: 3},
  taxicab:     {title, body, fact, code: "1729", scene: 4},
  pi:          {title, body, fact}
};
body is plain text under 120 words written for a first-year student. fact is one real fact about Ramanujan.

==============================================================
CONTRACT 5: ASSETS (owner C, js/assets.js)
==============================================================
Game.assets = {
  bg: { office: "assets/office.jpg", library: "assets/library.jpg", infinity: "assets/infinity.jpg", hospital: "assets/hospital.jpg", vault: "assets/vault.jpg" },
  portraits: { ramanujan: { src: "assets/ramanujan.png", cols: 3, rows: 3 }, hardy: { src: "assets/hardy.png", cols: 3, rows: 3 }, player: { src: "assets/player.png", cols: 1, rows: 1 } },
  colors: { office: "#...", library: "#...", infinity: "#...", hospital: "#...", vault: "#..." }
};
The engine uses an image if it loads. Otherwise it shows a CSS gradient built from colors, plus a coloured circle with the speaker's initial. Missing images must never break the game.

==============================================================
CONTRACT 6: ENGINE (owner A, js/engine.js)
==============================================================
Game.engine = { start: function () {...} } renders into #app: main menu (New Game, Continue only if Game.state.hasSave(), Leaderboard, How to Play), name entry (max 16 characters), dialogue scenes, puzzle frames, notebook viewer, pause menu, final door, and the end screen. It reads Game.story, Game.pages, Game.assets, Game.puzzles, Game.state and Game.leaderboard.

==============================================================
HISTORY FACTS (keep accurate)
==============================================================
Srinivasa Ramanujan was born on 22 December 1887. He worked as a clerk at the Madras Port Trust. He wrote to G. H. Hardy in 1913, went to Cambridge in 1914, was ill and in hospital in 1918, returned to India in 1919, and died in 1920. Anything fictional (the player character and the sealed-notebook framing) must read as part of the story, not as history.
```

## 11. Collaboration workflow

1. Create one GitHub repository and add all teammates as collaborators.
2. Each person works on their own branch (for example `feature/state`) and edits only their own files.
3. Open a small pull request into `main`. The integrator merges.
4. Vercel deploys `main` as production and gives every pull request its own preview link, so the team can try changes before merging.
5. Daily 10-minute check-in in the group chat: what is done, what is blocked.
6. After the Saturday freeze, only bug-fix pull requests are merged.

## 12. Deploying on Vercel

1. Push the repo to GitHub with `index.html` at the top level.
2. In Vercel, choose Add New, then Project, and import the GitHub repository.
3. Framework Preset: **Other**. Leave Build Command, Install Command and Output Directory empty (it is a plain static site; no `vercel.json` is needed).
4. Deploy. The production link appears when the build finishes. Each later push to `main` redeploys automatically.
5. Teammates can be added as GitHub collaborators. Whether they can also be added to the Vercel project depends on your Vercel plan, so check that before relying on it. Preview links may ask for a Vercel login depending on the project's Deployment Protection settings.
6. Vercel runs on Linux, so file names are case-sensitive. `Office.jpg` and `office.jpg` are different files. Use lowercase file names everywhere.
7. After deploying, replay the whole game on the live link.
8. Make an offline backup: zip the whole folder and check that it plays from a fresh unzip.

## 13. Definition of done and test checklist

- A new player can go from menu to ending in about 15 to 20 minutes with no errors.
- All four puzzles accept the right answer and reject wrong ones with a helpful message.
- Hints give 3 tiers and each press adds to the hint count.
- Closing and reopening the browser offers Continue at the right place.
- The final door accepts 139, 7, 3, 1729 in that order and does not reveal answers on a wrong try.
- The leaderboard lists previous runs sorted by score.
- Works on Chrome and Edge, on a phone, in a private window (without saving), and offline after the first load.
- No console errors.

**Bug report format:** what I did, what I expected, what happened, and the console error (F12, then Console).

## 14. Submission pack

Live Vercel link, offline zip, README (description, how to play, the math concepts, credits), 2 or 3 screenshots, and a short screen recording if possible.
