# Notebook of Infinity

A story-driven browser escape room about the mathematician Srinivasa Ramanujan. The player reads his sealed notebook, solves four puzzles, and enters a final vault using the codes they find.

## Run it

Open `index.html` in a browser, or serve the folder with any static server, for example `python3 -m http.server 3000`.

No build step and no dependencies. Progress is saved in the browser's `localStorage`; if storage is blocked, the game still runs but progress lasts only for the page session.

## Project layout

```
index.html               Single page; loads the scripts in order
css/style.css            Layout, dialogue, HUD, modals, leaderboard
data/story.js            Story lines (Game.story)
data/pages.js            Notebook pages (Game.pages)
js/assets.js             Image paths and fallback colours (Game.assets)
js/state.js              Run state, timer, saving, scoring (Game.state)
js/leaderboard.js        Leaderboard screen (Game.leaderboard)
js/engine.js             Screens, dialogue, puzzle frames, final vault (Game.engine)
js/puzzles/*.js          Four puzzles (Game.puzzles)
assets/                  Images (see assets/credits.md)
```

## Puzzles

| Key | Title | Answer / code |
| --- | --- | --- |
| `magicSquare` | The Magic Square | 139 |
| `partitions` | The Library Shelf | 7 (partitions of 5) |
| `nestedRadical` | The Staircase of Radicals | 3 |
| `taxicab` | The Taxicab Number | 1729 |

The final vault asks for the four codes in order: 139, 7, 3, 1729.

## Scoring

Score = 1000 - (seconds / 2) - (75 x hints), never below zero. Stars: 3 for 2 hints or fewer, 2 for 5 or fewer, 1 otherwise. The leaderboard keeps the top 10 runs on this device.

## Images

Eight images are needed (5 backgrounds, 3 portraits). The full list, sizes, and file names are in `assets/credits.md`. The game runs without them.

## Accessibility

- Every control is a native button or form field, reachable by keyboard.
- Dialogue and puzzle headings take focus when a screen changes.
- The pause menu and notebook are modal dialogs: Escape closes them and Tab stays inside.
- Puzzle answers are announced through live status regions.
