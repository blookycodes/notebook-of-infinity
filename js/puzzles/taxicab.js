window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

(function () {
  'use strict';

  var STYLE_ID = 'tx-style';
  var TARGET = 1729;
  var MAX_CUBE = 16;
  var PAIRS_NEEDED = 2;
  var SOLVED_REVEAL = 'Door code: 1729';
  var CSS = [
    '.tx-wrap { max-width: 440px; margin: 0 auto; color: #2a1f14; }',
    '.tx-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 12px; }',
    '.tx-cube { min-height: 56px; padding: 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.2; font: inherit; color: #2a1f14; background: #fff8e6; border: 2px solid #b99a64; border-radius: 6px; cursor: pointer; }',
    '.tx-cube[aria-pressed="true"] { background: #9a5b08; border-color: #6d3f05; color: #fff8e6; }',
    '.tx-cube:disabled { opacity: 0.5; cursor: default; }',
    '.tx-cube:focus-visible { outline: 3px solid #2b5fa8; outline-offset: 2px; }',
    '.tx-small { font-size: 0.75rem; }',
    '.tx-status { margin: 0 0 10px; }',
    '.tx-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }',
    '.tx-progress { margin: 8px 0 4px; font-weight: bold; }',
    '.tx-found { margin: 0 0 8px; padding-left: 22px; }',
    '.tx-msg { min-height: 1.5em; margin: 6px 0 0; font-weight: bold; }',
    '.tx-good { color: #2e6b2e; }',
    '.tx-bad { color: #9b2c2c; }'
  ].join('\n');

  // Adds the puzzle's styles to the page once.
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) { return; }
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Returns the cube of a number.
  function cube(n) {
    return n * n * n;
  }

  // Returns a number written with a superscript 3, such as 12 cubed.
  function cubeText(n) {
    return n + '\u00B3';
  }

  // Returns true when the two pairs contain the same two cubes.
  function samePair(pair, a, b) {
    return pair.a === a && pair.b === b;
  }

  // Draws the cube grid, selection controls, and found pairs into container.
  function mount(container, ctx) {
    injectStyle();
    container.innerHTML = '';

    var selected = [];
    var found = [];
    var solved = false;

    var wrap = document.createElement('div');
    wrap.className = 'tx-wrap';

    var grid = document.createElement('div');
    grid.className = 'tx-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Cubes from 1 to ' + MAX_CUBE);
    var cubeButtons = [];

    var status = document.createElement('p');
    status.className = 'tx-status';
    status.setAttribute('aria-live', 'polite');

    var checkButton = document.createElement('button');
    checkButton.type = 'button';
    checkButton.className = 'btn btn-primary';
    checkButton.textContent = 'Check this pair';
    checkButton.addEventListener('click', checkPair);

    var clearButton = document.createElement('button');
    clearButton.type = 'button';
    clearButton.className = 'btn';
    clearButton.textContent = 'Clear selection';
    clearButton.addEventListener('click', function () {
      if (solved) { return; }
      selected = [];
      setMessage('', '');
      render();
    });

    var progress = document.createElement('p');
    progress.className = 'tx-progress';
    var foundList = document.createElement('ol');
    foundList.className = 'tx-found';
    foundList.setAttribute('aria-label', 'Pairs found');
    var message = document.createElement('p');
    message.className = 'tx-msg';
    message.setAttribute('role', 'status');

    // Sets the feedback line below the controls.
    function setMessage(text, className) {
      message.textContent = text;
      message.className = 'tx-msg' + (className ? ' ' + className : '');
    }

    // Toggles a cube in the selection, allowing at most two.
    function toggle(value) {
      if (solved) { return; }
      var index = selected.indexOf(value);
      if (index !== -1) {
        selected.splice(index, 1);
      } else if (selected.length >= 2) {
        setMessage('You can select only two cubes. Clear the selection to start again.', 'tx-bad');
        return;
      } else {
        selected.push(value);
      }
      setMessage('', '');
      render();
    }

    // Checks the two selected cubes: a new pair must add up to 1729.
    function checkPair() {
      if (solved || selected.length !== 2) { return; }
      var a = Math.min(selected[0], selected[1]);
      var b = Math.max(selected[0], selected[1]);
      selected = [];
      var total = cube(a) + cube(b);
      if (total !== TARGET) {
        setMessage(cubeText(a) + ' + ' + cubeText(b) + ' makes ' + total + ', not 1729. Try another pair.', 'tx-bad');
        render();
        return;
      }
      var duplicate = found.some(function (pair) { return samePair(pair, a, b); });
      if (duplicate) {
        setMessage('You already found that pair. Reversed pairs count as the same, so pick a different one.', 'tx-bad');
        render();
        return;
      }
      found.push({ a: a, b: b });
      if (found.length >= PAIRS_NEEDED) {
        solved = true;
        setMessage('Both pairs found!', 'tx-good');
        render();
        ctx.solve(SOLVED_REVEAL);
        return;
      }
      setMessage('Correct! Find one more, different pair.', 'tx-good');
      render();
    }

    // Updates the selection text, button states, progress, and found list.
    function render() {
      cubeButtons.forEach(function (button, index) {
        var value = index + 1;
        button.setAttribute('aria-pressed', String(selected.indexOf(value) !== -1));
        button.disabled = solved;
      });
      if (selected.length === 0) {
        status.textContent = 'Select two cubes from the grid.';
      } else if (selected.length === 1) {
        status.textContent = 'Selected: ' + cubeText(selected[0]) + '. Select one more cube.';
      } else {
        status.textContent = 'Selected: ' + cubeText(selected[0]) + ' and ' + cubeText(selected[1]) + '.';
      }
      checkButton.disabled = solved || selected.length !== 2;
      clearButton.disabled = solved || selected.length === 0;
      progress.textContent = 'Pairs found: ' + found.length + ' of ' + PAIRS_NEEDED;
      foundList.innerHTML = '';
      found.forEach(function (pair) {
        var item = document.createElement('li');
        item.textContent = cubeText(pair.a) + ' + ' + cubeText(pair.b) + ' = ' + TARGET;
        foundList.appendChild(item);
      });
    }

    for (var n = 1; n <= MAX_CUBE; n += 1) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'tx-cube';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Cube of ' + n + ', which is ' + cube(n));
      var base = document.createElement('span');
      base.textContent = String(n);
      var value = document.createElement('span');
      value.className = 'tx-small';
      value.textContent = cubeText(n) + ' = ' + cube(n);
      button.appendChild(base);
      button.appendChild(value);
      button.addEventListener('click', (function (cubeNumber) {
        return function () { toggle(cubeNumber); };
      })(n));
      cubeButtons.push(button);
      grid.appendChild(button);
    }

    var actions = document.createElement('div');
    actions.className = 'tx-actions';
    actions.appendChild(checkButton);
    actions.appendChild(clearButton);

    wrap.appendChild(grid);
    wrap.appendChild(status);
    wrap.appendChild(actions);
    wrap.appendChild(progress);
    wrap.appendChild(foundList);
    wrap.appendChild(message);
    container.appendChild(wrap);
    render();
  }

  Game.puzzles.taxicab = {
    title: 'The Taxicab Number',
    intro: 'Find two different pairs of cubes that each add up to 1729. Select two cubes, then check the pair.',
    hints: [
      'Cubes grow fast. Try pairs where one cube is small and the other is large, then check the total.',
      'One pair uses the cube of 1. Find the cube that makes 1729 when added to it, then look for a second pair that uses different numbers.',
      'Worked example for 4104: 2 cubed + 16 cubed = 8 + 4096 = 4104, and 9 cubed + 15 cubed = 729 + 3375 = 4104. Use the same method for 1729.'
    ],
    mount: mount
  };
})();
