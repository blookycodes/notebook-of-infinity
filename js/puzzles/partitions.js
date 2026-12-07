/* Notebook of Infinity - Partitions puzzle (Person D)
 * Plain <script> file. No modules, no libraries, no network.
 * Interface: Game.puzzles.partitions.mount(container, ctx)
 * ctx provides: solve(), hint(), close(), reveal(text)
 */
window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

(function () {
    'use strict';

    var STYLE_ID = 'pt-partitions-style';
    var MAIN_N = 5;
    var BONUS_N = 6;

    /* ---------- Pure maths helpers (no DOM) ---------- */

    // Sort largest -> smallest and join: [2,3] and [3,2] both give "3+2".
    function normalize(piles) {
        return piles.slice().sort(function (a, b) { return b - a; }).join('+');
    }

    function sum(piles) {
        var t = 0;
        for (var i = 0; i < piles.length; i++) { t += piles[i]; }
        return t;
    }

    // Returns {ok:boolean, code:string}. Codes: empty | invalid | total | ok
    function validate(piles, n) {
        var i;
        if (!piles || piles.length === 0) { return { ok: false, code: 'empty' }; }
        for (i = 0; i < piles.length; i++) {
            var v = piles[i];
            if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v || v < 1) {
                return { ok: false, code: 'invalid' };
            }
        }
        if (sum(piles) !== n) { return { ok: false, code: 'total' }; }
        return { ok: true, code: 'ok' };
    }

    // Generates every partition of n as normalized keys (used only internally
    // to confirm the expected count; never shown to the player).
    function enumerateKeys(n) {
        var out = [];
        function walk(remaining, max, acc) {
            if (remaining === 0) { out.push(acc.join('+')); return; }
            for (var k = Math.min(max, remaining); k >= 1; k--) {
                acc.push(k);
                walk(remaining - k, k, acc);
                acc.pop();
            }
        }
        walk(n, n, []);
        return out;
    }

    function pretty(key) { return key.split('+').join(' + '); }

    /* ---------- Styles ---------- */

    var CSS = [
        '.pt-root{font-family:Georgia,"Palatino Linotype",Palatino,serif;color:#3b2a14;background:linear-gradient(#f3e6c4,#e6d3a0);border:3px solid #8a6a2f;border-radius:10px;padding:14px;max-width:760px;margin:0 auto;box-sizing:border-box;box-shadow:inset 0 0 40px rgba(120,80,20,.25)}',
        '.pt-root *{box-sizing:border-box}',
        '.pt-title{margin:0 0 4px;font-size:1.45rem;color:#5a3b10;text-align:center}',
        '.pt-sub{margin:0 0 8px;text-align:center;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#8a6a2f}',
        '.pt-desc{margin:0 0 10px;font-size:.95rem;line-height:1.4}',
        '.pt-shelf{background:linear-gradient(#6b4423,#4a2d14);border-radius:6px;padding:8px 10px;margin-bottom:10px;color:#f3e6c4;display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between}',
        '.pt-pool{display:flex;gap:4px}',
        '.pt-book{display:inline-block;width:14px;height:34px;border-radius:2px;border:1px solid #2c1a0a;background:linear-gradient(90deg,#b8862f,#e0b45a 50%,#a77a28);box-shadow:0 0 0 1px rgba(255,220,130,.25) inset}',
        '.pt-book.pt-off{opacity:.25;filter:grayscale(.8)}',
        '.pt-total{font-weight:bold;font-size:1.05rem}',
        '.pt-total.pt-full{color:#ffd878}',
        '.pt-build{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;min-height:120px;background:rgba(255,248,225,.55);border:1px dashed #8a6a2f;border-radius:8px;padding:10px;margin-bottom:8px}',
        '.pt-empty{color:#8a6a2f;font-style:italic;align-self:center}',
        '.pt-plus{align-self:center;font-weight:bold;color:#8a6a2f}',
        '.pt-pile{display:flex;flex-direction:column;align-items:center;gap:4px;animation:pt-pop .25s ease-out}',
        '.pt-stack{display:flex;gap:2px;align-items:flex-end;min-height:36px}',
        '.pt-num{font-size:1.2rem;font-weight:bold;border:2px solid #8a6a2f;border-radius:6px;min-width:36px;text-align:center;background:#fff7dc}',
        '.pt-ctl{display:flex;gap:3px}',
        '.pt-btn{font:inherit;cursor:pointer;border:2px solid #8a6a2f;border-radius:6px;background:linear-gradient(#f6e3a8,#d9b668);color:#3b2a14;padding:6px 10px;min-width:40px;min-height:40px;touch-action:manipulation}',
        '.pt-btn:hover:not(:disabled){background:linear-gradient(#ffeebb,#e6c477)}',
        '.pt-btn:focus-visible{outline:3px solid #2b5fa8;outline-offset:2px}',
        '.pt-btn:disabled{opacity:.45;cursor:not-allowed}',
        '.pt-btn.pt-primary{background:linear-gradient(#c79a3a,#9a7020);color:#fff8e0;font-weight:bold}',
        '.pt-btn.pt-small{padding:2px 6px;min-width:32px;min-height:32px}',
        '.pt-actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}',
        '.pt-progress{font-weight:bold;margin:6px 0}',
        '.pt-msg{min-height:2.6em;padding:6px 10px;border-radius:6px;background:rgba(255,255,255,.45);border-left:4px solid #8a6a2f}',
        '.pt-msg.pt-good{border-left-color:#2e7d32;background:rgba(200,240,200,.6)}',
        '.pt-msg.pt-bad{border-left-color:#a33;background:rgba(250,210,200,.6)}',
        '.pt-found{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;padding:0;list-style:none}',
        '.pt-chip{background:#fff7dc;border:1px solid #b8862f;border-radius:14px;padding:2px 10px;animation:pt-pop .3s ease-out}',
        '.pt-done{margin-top:10px;padding:10px;border:2px solid #b8862f;border-radius:8px;background:rgba(255,236,170,.7);animation:pt-glow 1.6s ease-in-out 2}',
        '.pt-footer{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;justify-content:space-between}',
        '.pt-tag{font-size:.75rem;background:#6b4423;color:#f3e6c4;border-radius:4px;padding:1px 6px;margin-left:6px;vertical-align:middle}',
        '@keyframes pt-pop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}',
        '@keyframes pt-glow{0%,100%{box-shadow:0 0 0 rgba(255,200,80,0)}50%{box-shadow:0 0 22px rgba(255,200,80,.9)}}',
        '@media (max-width:480px){.pt-root{padding:10px}.pt-title{font-size:1.2rem}}',
        '@media (prefers-reduced-motion:reduce){.pt-pile,.pt-chip,.pt-done{animation:none}}'
    ].join('\n');

    function injectStyle() {
        if (document.getElementById(STYLE_ID)) { return; }
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.appendChild(document.createTextNode(CSS));
        document.head.appendChild(s);
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) { e.className = cls; }
        if (text !== undefined) { e.textContent = text; }
        return e;
    }

    /* ---------- Puzzle ---------- */

    Game.puzzles.partitions = {
        // Exposed only so the logic can be unit-tested outside the browser.
        _logic: { normalize: normalize, validate: validate, enumerateKeys: enumerateKeys, sum: sum },

        mount: function (container, ctx) {
            injectStyle();

            var state = {
                n: MAIN_N,
                piles: [],
                found: [],            // normalized keys, discovery order
                foundSet: {},         // key -> true
                expected: enumerateKeys(MAIN_N).length, // 7
                solved: false,        // main puzzle solved
                completionSent: false // guards ctx.solve / ctx.reveal
            };
            var bonusDone = false;

            container.innerHTML = '';
            var root = el('div', 'pt-root');
            container.appendChild(root);

            var title = el('h2', 'pt-title');
            var sub = el('div', 'pt-sub', 'The Library of Piles');
            var desc = el('p', 'pt-desc');
            var shelf = el('div', 'pt-shelf');
            var pool = el('div', 'pt-pool');
            var total = el('div', 'pt-total');
            shelf.appendChild(pool);
            shelf.appendChild(total);
            var build = el('div', 'pt-build');
            build.setAttribute('aria-label', 'Current arrangement');
            var actions = el('div', 'pt-actions');
            var addPileBtn = el('button', 'pt-btn', '+ Add pile');
            var submitBtn = el('button', 'pt-btn pt-primary', 'Add This Arrangement');
            var resetBtn = el('button', 'pt-btn', 'Reset Arrangement');
            [addPileBtn, submitBtn, resetBtn].forEach(function (b) { b.type = 'button'; actions.appendChild(b); });
            var progress = el('div', 'pt-progress');
            var msg = el('div', 'pt-msg');
            msg.setAttribute('role', 'status');
            msg.setAttribute('aria-live', 'polite');
            var foundList = el('ul', 'pt-found');
            var doneBox = el('div', 'pt-done');
            doneBox.style.display = 'none';
            var footer = el('div', 'pt-footer');
            var hintBtn = el('button', 'pt-btn', 'Hint');
            var bonusBtn = el('button', 'pt-btn', 'Optional: try n = 6');
            var closeBtn = el('button', 'pt-btn', 'Close');
            [hintBtn, bonusBtn, closeBtn].forEach(function (b) { b.type = 'button'; });
            bonusBtn.style.display = 'none';
            footer.appendChild(hintBtn);
            footer.appendChild(bonusBtn);
            footer.appendChild(closeBtn);

            [title, sub, desc, shelf, build, actions, progress, msg, foundList, doneBox, footer]
                .forEach(function (n) { root.appendChild(n); });

            function setMsg(text, kind) {
                msg.textContent = text;
                msg.className = 'pt-msg' + (kind ? ' pt-' + kind : '');
            }

            function describeText() {
                if (state.n === MAIN_N) {
                    desc.textContent = 'You have 5 books. A partition splits them into piles of one or more books. ' +
                        'Order does not matter: 3 + 2 is the same arrangement as 2 + 3. ' +
                        'Find all 7 different ways to arrange the 5 books.';
                } else {
                    desc.textContent = 'Optional challenge: now you have 6 books. Find all 11 different ways to arrange them. ' +
                        'This does not affect your story progress or score.';
                }
            }

            function renderTitle() {
                title.textContent = state.n === MAIN_N ? 'Partitions: Five Books' : 'Partitions: Six Books';
                if (state.n === BONUS_N) {
                    var t = el('span', 'pt-tag', 'OPTIONAL');
                    title.appendChild(t);
                }
            }

            function renderProgress() {
                progress.textContent = 'Found ' + state.found.length + ' of ' + state.expected;
            }

            function renderFound() {
                foundList.innerHTML = '';
                state.found.forEach(function (k) { foundList.appendChild(el('li', 'pt-chip', pretty(k))); });
            }

            function locked() {
                return state.n === MAIN_N ? state.solved : bonusDone;
            }

            function renderBuilder() {
                var t = sum(state.piles);
                var i;
                pool.innerHTML = '';
                for (i = 0; i < state.n; i++) {
                    pool.appendChild(el('span', 'pt-book' + (i < t ? '' : ' pt-off')));
                }
                total.textContent = 'Current total: ' + t + ' / ' + state.n;
                total.className = 'pt-total' + (t === state.n ? ' pt-full' : '');

                build.innerHTML = '';
                if (state.piles.length === 0) {
                    build.appendChild(el('span', 'pt-empty', 'No piles yet. Press "+ Add pile".'));
                }
                state.piles.forEach(function (size, idx) {
                    if (idx > 0) { build.appendChild(el('span', 'pt-plus', '+')); }
                    var pile = el('div', 'pt-pile');
                    var stack = el('div', 'pt-stack');
                    for (var b = 0; b < size; b++) { stack.appendChild(el('span', 'pt-book')); }
                    pile.appendChild(stack);
                    pile.appendChild(el('div', 'pt-num', '[' + size + ']'));
                    var ctl = el('div', 'pt-ctl');
                    var minus = el('button', 'pt-btn pt-small', '\u2212');
                    var plus = el('button', 'pt-btn pt-small', '+');
                    var del = el('button', 'pt-btn pt-small', '\u2715');
                    minus.type = plus.type = del.type = 'button';
                    minus.setAttribute('aria-label', 'Decrease pile ' + (idx + 1));
                    plus.setAttribute('aria-label', 'Increase pile ' + (idx + 1));
                    del.setAttribute('aria-label', 'Remove pile ' + (idx + 1));
                    minus.disabled = locked() || size <= 1;
                    plus.disabled = locked() || sum(state.piles) >= state.n;
                    del.disabled = locked();
                    minus.onclick = function () { if (state.piles[idx] > 1) { state.piles[idx]--; renderBuilder(); } };
                    plus.onclick = function () { if (sum(state.piles) < state.n) { state.piles[idx]++; renderBuilder(); } };
                    del.onclick = function () { state.piles.splice(idx, 1); renderBuilder(); };
                    ctl.appendChild(minus); ctl.appendChild(plus); ctl.appendChild(del);
                    pile.appendChild(ctl);
                    build.appendChild(pile);
                });

                addPileBtn.disabled = locked() || t >= state.n;
                submitBtn.disabled = locked();
                resetBtn.disabled = locked();
            }

            function renderAll() {
                renderTitle();
                describeText();
                renderProgress();
                renderFound();
                renderBuilder();
            }

            function showDone() {
                doneBox.style.display = '';
                doneBox.innerHTML = '';
                doneBox.appendChild(el('strong', '', 'All seven partitions discovered!'));
                var list = el('p', '');
                list.textContent = state.found.map(pretty).join('   |   ');
                doneBox.appendChild(list);
                doneBox.appendChild(el('p', '',
                    'Why does order not matter? Piles on a shelf are just piles: swapping the 3-pile and the 2-pile ' +
                    'changes where they stand, not how many books each holds. So 3 + 2 and 2 + 3 count once. ' +
                    'Ramanujan loved counting these partitions: p(5) = 7.'));
            }

            function finishMain() {
                if (state.completionSent) { return; }
                state.completionSent = true;
                state.solved = true;
                showDone();
                bonusBtn.style.display = '';
                renderBuilder();
                ctx.solve();
                ctx.reveal('Shelf code: 7');
            }

            function submit() {
                if (locked()) { return; }
                var res = validate(state.piles, state.n);
                if (!res.ok) {
                    if (res.code === 'empty') { setMsg('Add at least one pile.', 'bad'); }
                    else if (res.code === 'invalid') { setMsg('Every pile must contain at least one book.', 'bad'); }
                    else { setMsg('Your piles must add up to exactly ' + state.n + '.', 'bad'); }
                    return;
                }
                var key = normalize(state.piles);
                if (state.foundSet[key]) {
                    setMsg('You have already discovered this arrangement.', 'bad');
                    return;
                }
                state.foundSet[key] = true;
                state.found.push(key);
                state.piles = [];
                renderProgress();
                renderFound();
                renderBuilder();

                if (state.found.length === state.expected) {
                    if (state.n === MAIN_N) {
                        setMsg('All seven partitions discovered!', 'good');
                        finishMain();
                    } else {
                        bonusDone = true;
                        setMsg('All eleven partitions of six discovered! Ramanujan would be proud.', 'good');
                        renderBuilder();
                    }
                } else {
                    setMsg('Excellent! You discovered a new partition.', 'good');
                }
            }

            function startBonus() {
                if (!state.solved || state.n === BONUS_N) { return; }
                state.n = BONUS_N;
                state.piles = [];
                state.found = [];
                state.foundSet = {};
                state.expected = enumerateKeys(BONUS_N).length; // 11
                bonusDone = false;
                bonusBtn.style.display = 'none';
                doneBox.style.display = 'none';
                setMsg('Optional challenge started. Take your time.', '');
                renderAll();
            }

            addPileBtn.onclick = function () {
                if (locked()) { return; }
                if (sum(state.piles) < state.n) { state.piles.push(1); renderBuilder(); }
            };
            resetBtn.onclick = function () {
                if (locked()) { return; }
                state.piles = [];
                setMsg('Arrangement cleared.', '');
                renderBuilder();
            };
            submitBtn.onclick = submit;
            bonusBtn.onclick = startBonus;
            hintBtn.onclick = function () { ctx.hint(); };
            closeBtn.onclick = function () { ctx.close(); };

            setMsg('Build an arrangement, then press "Add This Arrangement".', '');
            renderAll();
        }
    };
})();
