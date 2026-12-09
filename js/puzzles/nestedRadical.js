window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

(function () {
  'use strict';

  var STYLE_ID = 'nr-style';
  var REVEAL_TEXT = 'Staircase code: 3';
  var GLOW_DELAY_MS = 1400;
  var STEPS = [
    { left: 3, k: 2, answer: 4 },
    { left: 4, k: 3, answer: 5 },
    { left: 5, k: 4, answer: 6 },
    { left: 6, k: 5, answer: 7 }
  ];
  var EXPLANATION = '<strong>The pattern:</strong> n\u00B2 = 1 + (n \u2212 1)(n + 1).<br>' +
    '\u221A(1 + 2 \u00D7 4) = 3, \u221A(1 + 3 \u00D7 5) = 4, \u221A(1 + 4 \u00D7 6) = 5, \u221A(1 + 5 \u00D7 7) = 6.<br>' +
    'Layer by layer the staircase reads 3 = \u221A(1 + 2\u221A(1 + 3\u221A(1 + 4\u221A(1 + \u2026)))), and it settles to exactly 3.';
  var CSS = [
    '.nr-root { max-width: 520px; margin: 0 auto; color: #2a1f14; }',
    '.nr-stairs { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }',
    '.nr-step { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #e6d7b4; border: 2px solid #8a6a2f; border-radius: 6px; transition: background 0.3s, border-color 0.3s; }',
    '.nr-step:nth-child(2) { margin-left: 12px; }',
    '.nr-step:nth-child(3) { margin-left: 24px; }',
    '.nr-step:nth-child(4) { margin-left: 36px; }',
    '.nr-num { width: 28px; height: 28px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #2a1f14; color: #f4e9cf; font-weight: bold; }',
    '.nr-eq { flex: 1; font-size: 1.05rem; white-space: nowrap; overflow-x: auto; }',
    '.nr-input { width: 64px; min-height: 40px; margin: 0 4px; font: inherit; font-size: 1.1rem; text-align: center; color: #2a1f14; background: #fffaf0; border: 2px solid #8a6a2f; border-radius: 4px; }',
    '.nr-input[readonly] { background: transparent; }',
    '.nr-input:focus-visible { outline: 3px solid #2b5fa8; outline-offset: 2px; }',
    '.nr-mark { width: 20px; flex: none; text-align: center; font-weight: bold; }',
    '.nr-ok { background: #cfe8c4; border-color: #2e6b2e; }',
    '.nr-ok .nr-mark { color: #2e6b2e; }',
    '.nr-bad { background: #f0c3c3; border-color: #9b2c2c; }',
    '.nr-bad .nr-mark { color: #9b2c2c; }',
    '.nr-win { animation: nr-glow 0.8s ease both; }',
    '@keyframes nr-glow { 0% { transform: translateX(0); } 50% { transform: translateX(8px); box-shadow: 0 0 14px #e0b84c; } 100% { transform: translateX(0); } }',
    '.nr-feedback { min-height: 1.5em; margin: 8px 0 0; font-weight: bold; }',
    '.nr-explain { margin-top: 12px; padding: 10px; background: #fff8e6; border: 1px solid #b99a64; border-radius: 6px; line-height: 1.5; }',
    '@media (prefers-reduced-motion: reduce) { .nr-win { animation: none; } }'
  ].join('\n');

  // Adds the staircase styles to the page once.
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) { return; }
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Draws the four stone steps into container, checks the answers, and solves when all are right.
  function mount(container, ctx) {
    injectStyle();
    container.innerHTML = '';

    var root = document.createElement('div');
    root.className = 'nr-root';
    var stairs = document.createElement('div');
    stairs.className = 'nr-stairs';
    var solved = STEPS.map(function () { return false; });
    var rows = [];
    var inputs = [];
    var marks = [];
    var finished = false;

    var feedback = document.createElement('p');
    feedback.className = 'nr-feedback';
    feedback.setAttribute('role', 'status');

    var checkButton = document.createElement('button');
    checkButton.type = 'button';
    checkButton.className = 'btn btn-primary';
    checkButton.textContent = 'Check steps';
    checkButton.addEventListener('click', check);

    // Marks a step as correct and locks its input.
    function lockStep(i) {
      solved[i] = true;
      inputs[i].readOnly = true;
      rows[i].className = 'nr-step nr-ok';
      marks[i].textContent = '\u2713';
    }

    // Checks every open step and reports the result; finishes when all four are right.
    function check() {
      if (finished) { return; }
      var empty = 0;
      var wrong = 0;
      STEPS.forEach(function (step, i) {
        if (solved[i]) { return; }
        var text = inputs[i].value.trim();
        if (text === '') {
          empty += 1;
          rows[i].className = 'nr-step';
          marks[i].textContent = '';
          return;
        }
        if (Number(text) === step.answer) {
          lockStep(i);
        } else {
          wrong += 1;
          rows[i].className = 'nr-step nr-bad';
          marks[i].textContent = '\u2717';
        }
      });

      var count = solved.filter(Boolean).length;
      if (count === STEPS.length) {
        finish();
        return;
      }
      if (wrong > 0 && empty > 0) {
        feedback.textContent = 'Fill in the empty steps and fix the red ones.';
      } else if (wrong > 0) {
        feedback.textContent = 'Some steps are not right yet. Try again.';
      } else if (empty > 0) {
        feedback.textContent = 'Please fill in every empty step before checking.';
      } else {
        feedback.textContent = count + ' of ' + STEPS.length + ' steps solved.';
      }
    }

    // Glows the staircase, shows the pattern, and solves once the glow is visible.
    function finish() {
      finished = true;
      checkButton.disabled = true;
      inputs.forEach(function (input) { input.readOnly = true; });
      rows.forEach(function (row, i) {
        window.setTimeout(function () { row.classList.add('nr-win'); }, i * 180);
      });
      feedback.textContent = 'The staircase glows. Every step is correct!';
      var explain = document.createElement('div');
      explain.className = 'nr-explain';
      explain.innerHTML = EXPLANATION;
      root.appendChild(explain);
      window.setTimeout(function () {
        if (container.isConnected) { ctx.solve(REVEAL_TEXT); }
      }, GLOW_DELAY_MS);
    }

    STEPS.forEach(function (step, i) {
      var row = document.createElement('div');
      row.className = 'nr-step';
      var num = document.createElement('div');
      num.className = 'nr-num';
      num.textContent = String(i + 1);
      var eq = document.createElement('div');
      eq.className = 'nr-eq';
      eq.appendChild(document.createTextNode(step.left + ' = \u221A(1 + ' + step.k + ' \u00D7 '));
      var input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.maxLength = 3;
      input.className = 'nr-input';
      input.setAttribute('aria-label', 'Step ' + (i + 1) + ': the missing number in the square root of 1 plus ' + step.k + ' times the missing number, which equals ' + step.left);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) { check(); }
      });
      input.addEventListener('input', function () {
        if (solved[i]) { return; }
        rows[i].className = 'nr-step';
        marks[i].textContent = '';
      });
      eq.appendChild(input);
      eq.appendChild(document.createTextNode(')'));
      var mark = document.createElement('div');
      mark.className = 'nr-mark';
      mark.setAttribute('aria-hidden', 'true');
      row.appendChild(num);
      row.appendChild(eq);
      row.appendChild(mark);
      stairs.appendChild(row);
      rows.push(row);
      inputs.push(input);
      marks.push(mark);
    });

    root.appendChild(stairs);
    root.appendChild(checkButton);
    root.appendChild(feedback);
    container.appendChild(root);
  }

  Game.puzzles.nestedRadical = {
    title: 'The Staircase of Radicals',
    intro: 'Each stone step is missing one number. Fill in all four to climb the staircase.',
    hints: [
      'Square the number on the left side of the step. That tells you what the whole expression under the root must equal.',
      'After squaring, subtract 1, then divide by the number in front of the blank. Use the same method for every step.',
      'Worked example for 4 = \u221A(1 + 3 \u00D7 ?): square both sides to get 16 = 1 + 3 \u00D7 ?. Subtract 1 to get 15 = 3 \u00D7 ?. Now divide by 3 to find the blank, and try the other steps the same way.'
    ],
    mount: mount
  };
})();
