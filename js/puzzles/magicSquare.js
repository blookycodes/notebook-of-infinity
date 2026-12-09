window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

(function () {
  'use strict';

  var STYLE_ID = 'ms-style';
  var CODE_REVEAL = 'Safe code: 139';
  var GRID = [
    [22, 12, 18, 87],
    [88, 17, 9, 25],
    [10, 24, 89, 16],
    [19, 86, 23, 11]
  ];
  var BLANKS = [
    { row: 1, col: 0, answer: 88 },
    { row: 2, col: 3, answer: 16 },
    { row: 3, col: 1, answer: 86 }
  ];
  var CSS = [
    '.ms-wrap { max-width: 420px; margin: 0 auto; color: #2a1f14; }',
    '.ms-grid { width: 100%; table-layout: fixed; border-spacing: 6px; margin-bottom: 12px; }',
    '.ms-grid td { height: 56px; padding: 0; text-align: center; font-size: 1.25rem; font-weight: bold; background: #fff8e6; border: 2px solid #b99a64; border-radius: 6px; }',
    '.ms-grid td.ms-blank { background: #f1dfb0; }',
    '.ms-grid td.ms-right { background: #cfe8c4; border-color: #2e6b2e; }',
    '.ms-grid td.ms-wrong { background: #f0c3c3; border-color: #9b2c2c; }',
    '.ms-input { width: 100%; min-height: 44px; height: 100%; border: 0; background: transparent; color: inherit; font: inherit; font-size: 1.25rem; font-weight: bold; text-align: center; }',
    '.ms-input:focus-visible { outline: 3px solid #2b5fa8; outline-offset: -3px; }',
    '.ms-msg { min-height: 1.5em; margin: 12px 0 0; font-weight: bold; }',
    '.ms-good { color: #2e6b2e; }',
    '.ms-bad { color: #9b2c2c; }',
    '@media (max-width: 360px) { .ms-grid td { height: 46px; font-size: 1.05rem; } }'
  ].join('\n');

  // Adds the square's styles to the page once.
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) { return; }
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Returns the index in BLANKS for a grid position, or -1 when the cell is fixed.
  function blankIndex(row, col) {
    for (var i = 0; i < BLANKS.length; i += 1) {
      if (BLANKS[i].row === row && BLANKS[i].col === col) { return i; }
    }
    return -1;
  }

  // Draws the magic square into container and checks the three blanks.
  function mount(container, ctx) {
    injectStyle();
    container.innerHTML = '';

    var wrap = document.createElement('div');
    wrap.className = 'ms-wrap';
    var table = document.createElement('table');
    table.className = 'ms-grid';
    var caption = document.createElement('caption');
    caption.className = 'visually-hidden';
    caption.textContent = 'Magic square with three blank cells';
    table.appendChild(caption);

    var inputs = [];
    var cells = [];
    var solved = false;
    var message = document.createElement('p');
    message.className = 'ms-msg';
    message.setAttribute('role', 'status');

    // Sets the feedback line under the square.
    function setMessage(text, className) {
      message.textContent = text;
      message.className = 'ms-msg' + (className ? ' ' + className : '');
    }

    // Checks every blank, marks each cell, and solves the puzzle when all are right.
    function check() {
      if (solved) { return; }
      var anyEmpty = false;
      var anyWrong = false;
      var allRight = true;
      BLANKS.forEach(function (blank, i) {
        var text = inputs[i].value.trim();
        var right = text !== '' && Number(text) === blank.answer;
        var state = 'ms-blank';
        if (text !== '') {
          state += right ? ' ms-right' : ' ms-wrong';
        }
        cells[i].className = state;
        inputs[i].readOnly = right;
        inputs[i].setAttribute('aria-invalid', String(text !== '' && !right));
        if (text === '') { anyEmpty = true; }
        if (text !== '' && !right) { anyWrong = true; }
        if (!right) { allRight = false; }
      });

      if (allRight) {
        solved = true;
        setMessage('Correct! Every line adds up to 139.', 'ms-good');
        ctx.solve(CODE_REVEAL);
        return;
      }
      if (anyWrong) {
        setMessage('Some cells are not right yet. The red ones need another look.', 'ms-bad');
      } else if (anyEmpty) {
        setMessage('Fill in every blank before checking.', 'ms-bad');
      }
    }

    for (var r = 0; r < 4; r += 1) {
      var tr = document.createElement('tr');
      for (var c = 0; c < 4; c += 1) {
        const td = document.createElement('td');
        const index = blankIndex(r, c);
        if (index === -1) {
          td.textContent = String(GRID[r][c]);
        } else {
          const input = document.createElement('input');
          input.type = 'text';
          input.inputMode = 'numeric';
          input.autocomplete = 'off';
          input.maxLength = 3;
          input.className = 'ms-input';
          input.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1));
          input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) { check(); }
          });
          input.addEventListener('input', function () {
            cells[index].className = 'ms-blank';
            inputs[index].removeAttribute('aria-invalid');
          });
          td.className = 'ms-blank';
          td.appendChild(input);
          inputs[index] = input;
          cells[index] = td;
        }
        tr.appendChild(td);
      }
      table.appendChild(tr);
    }

    var checkButton = document.createElement('button');
    checkButton.type = 'button';
    checkButton.className = 'btn btn-primary';
    checkButton.textContent = 'Check answers';
    checkButton.addEventListener('click', check);

    wrap.appendChild(table);
    wrap.appendChild(checkButton);
    wrap.appendChild(message);
    container.appendChild(wrap);
  }

  Game.puzzles.magicSquare = {
    title: 'The Magic Square',
    intro: 'Every row, column and both diagonals add up to the same total. Fill in the three blank cells.',
    hints: [
      'Look at each gap. Every row, column and diagonal adds up to the same total, so a gap is the number that completes its line.',
      'Each row has exactly one blank. Add up the three numbers you can see in that row, then subtract that sum from 139.',
      'Worked example: in the top row, 22 + 12 + 18 + ? = 139. The missing value is 139 - 52 = 87. Use the same method on the rows that have a blank.'
    ],
    mount: mount
  };
})();
