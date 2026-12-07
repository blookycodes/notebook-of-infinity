# Notebook of Infinity: Person C deliverables
Files: data/story.js, data/pages.js, js/assets.js, js/puzzles/nestedRadical.js, assets/credits.md.
No frameworks, modules, fetch or CDN. Load with plain script tags (assets.js, pages.js, story.js, puzzle).

## Integration notes for Person A
- Story: Game.story.start = "s1_01"; Game.story.nodes[id] = {id,bg,speaker,portrait,text,next,choices,puzzle,unlock}. Adjust if your engine expects an array.
- Background ids: office, library, infinity, hospital, vault. Portraits: ramanujan, hardy, player.
- Puzzle ids used: magicSquare (139), partitions (7), nestedRadical (3), taxicab (1729), finalVault (139, 7, 3, 1729 in order).
- Pages: Game.pages.notebook_page_01..05 {title, explanation, fact, code}.
- Helpers: Game.assets.applyBackground(el,id), applyPortrait(img,id), play(id) (all fail safely).

## Nested Radical hints for js/hints.js
1. Nudge: Try squaring the number on the left side of each equation first.
2. Stronger: After squaring, subtract 1, then divide by the number multiplying the blank.
3. Worked example: For 4 = √(1 + 3 × [?]), square both sides: 16 = 1 + 3 × [?]. Subtract 1: 15 = 3 × [?]. Divide by 3 to find the blank. Now try the other steps the same way.
