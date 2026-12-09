window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

(function () {
  'use strict';

  var STYLE_ID = 'pt-style';
  var BOOKS = 5;
  var REVEAL_TEXT = 'Shelf code: 7';
  var CSS = [
    '.pt-wrap { max-width: 460px; margin: 0 auto; color: #2a1f14; }',
    '.pt-note { margin: 0 0 10px; font-style: italic; font-size: 0.95rem; }',
    '.pt-status { margin: 0 0 8px; }',
    '.pt-sizes { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }',
    '.pt-size { min-width: 52px; }',
    '.pt-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }',
    '.pt-progress { margin: 8px 0 6px; font-weight: bold; }',
    '.pt-found { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; padding: 0; margin: 0 0 8px; }',
    '.pt-chip { padding: 2px 10px; background: #fff8e6; border: 1px solid #b99a64; border-radius: 14px; }',
    '.pt-msg { min-height: 1.5em; margin: 6px 0 0; font-weight: bold; }',
    '.pt-good { color: #2e6b2e; }',
    '.pt-bad { color: #9b2c2c; }'
  ].join('\n');

  // Adds the shelf styles to the page once.
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) { return; }
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Recursively builds every partition of n as a descending key such as "3+1+1".
  function allKeys(n) {
    var keys = [];
    (function walk(remaining, largest, parts) {
      if (remaining === 0) {
        keys.push(parts.join('+'));
        return;
      }
      for (var k = Math.min(largest, remaining); k >= 1; k -= 1) {
        parts.push(k);
        walk(remaining - k, k, parts);
        parts.pop();
      }
    })(n, n, []);
    return keys;
  }

  // Returns the order-independent key for a list of piles, such as "3+2" for [2, 3].
  function arrangementKey(piles) {
    return piles.slice().sort(function (a, b) { return b - a; }).join('+');
  }

  // Returns a key written with spaces, such as "3 + 2".
  function prettyKey(key) {
    return key.split('+').join(' + ');
  }

  // Adds up the books placed on the shelf.
  function totalOf(piles) {
    return piles.reduce(function (sum, pile) { return sum + pile; }, 0);
  }

  // Draws the shelf builder into container and checks submitted arrangements.
  function mount(container, ctx) {
    injectStyle();
    container.innerHTML = '';

    var expected = allKeys(BOOKS).length;
    var piles = [];
    var found = [];
    var foundSet = {};
    var solved = false;

    var wrap = document.createElement('div');
    wrap.className = 'pt-wrap';
    var note = document.createElement('p');
    note.className = 'pt-note';
    note.textContent = 'Order does not matter: 3 + 2 and 2 + 3 are the same arrangement.';
    var arrangement = document.createElement('p');
    arrangement.className = 'pt-status';
    arrangement.setAttribute('aria-live', 'polite');
    var books = document.createElement('p');
    books.className = 'pt-status';

    var sizeGroup = document.createElement('div');
    sizeGroup.className = 'pt-sizes';
    sizeGroup.setAttribute('role', 'group');
    sizeGroup.setAttribute('aria-label', 'Add a pile');
    var sizeButtons = [];

    var actions = document.createElement('div');
    actions.className = 'pt-actions';
    var undoButton = document.createElement('button');
    undoButton.type = 'button';
    undoButton.className = 'btn';
    undoButton.textContent = 'Remove last pile';
    var clearButton = document.createElement('button');
    clearButton.type = 'button';
    clearButton.className = 'btn';
    clearButton.textContent = 'Clear';
    var submitButton = document.createElement('button');
    submitButton.type = 'button';
    submitButton.className = 'btn btn-primary';
    submitButton.textContent = 'Add this arrangement';

    var progress = document.createElement('p');
    progress.className = 'pt-progress';
    var foundList = document.createElement('ul');
    foundList.className = 'pt-found';
    foundList.setAttribute('aria-label', 'Arrangements found');
    var message = document.createElement('p');
    message.className = 'pt-msg';
    message.setAttribute('role', 'status');

    // Sets the feedback line below the shelf.
    function setMessage(text, className) {
      message.textContent = text;
      message.className = 'pt-msg' + (className ? ' ' + className : '');
    }

    // Updates the arrangement text, enabled controls, progress, and found list.
    function render() {
      var total = totalOf(piles);
      arrangement.textContent = piles.length > 0
        ? 'Current arrangement: ' + prettyKey(arrangementKey(piles))
        : 'Current arrangement: none yet';
      books.textContent = 'Books on the shelf: ' + total + ' of ' + BOOKS;
      sizeButtons.forEach(function (button, index) {
        button.disabled = solved || total + (index + 1) > BOOKS;
      });
      undoButton.disabled = solved || piles.length === 0;
      clearButton.disabled = solved || piles.length === 0;
      submitButton.disabled = solved || piles.length === 0;
      progress.textContent = 'Found ' + found.length + ' of ' + expected;
      foundList.innerHTML = '';
      found.forEach(function (key) {
        var chip = document.createElement('li');
        chip.className = 'pt-chip';
        chip.textContent = prettyKey(key);
        foundList.appendChild(chip);
      });
    }

    // Adds a pile of the given size when it fits on the shelf.
    function addPile(size) {
      if (solved || totalOf(piles) + size > BOOKS) { return; }
      piles.push(size);
      setMessage('', '');
      render();
    }

    // Submits the current arrangement; solves the puzzle once every arrangement is found.
    function submit() {
      if (solved) { return; }
      if (piles.length === 0) {
        setMessage('Add at least one pile first.', 'pt-bad');
        return;
      }
      var total = totalOf(piles);
      if (total !== BOOKS) {
        setMessage('You have ' + total + ' of ' + BOOKS + ' books on the shelf. Add the rest.', 'pt-bad');
        return;
      }
      var key = arrangementKey(piles);
      piles = [];
      if (foundSet[key]) {
        setMessage('You already found ' + prettyKey(key) + '. Order does not matter, so it counts once.', 'pt-bad');
        render();
        return;
      }
      foundSet[key] = true;
      found.push(key);
      if (found.length === expected) {
        solved = true;
        setMessage('All ' + expected + ' arrangements found!', 'pt-good');
        render();
        ctx.solve(REVEAL_TEXT);
        return;
      }
      setMessage('Yes! ' + prettyKey(key) + ' is a new arrangement.', 'pt-good');
      render();
    }

    for (var size = 1; size <= BOOKS; size += 1) {
      var sizeButton = document.createElement('button');
      sizeButton.type = 'button';
      sizeButton.className = 'btn pt-size';
      sizeButton.textContent = String(size);
      sizeButton.setAttribute('aria-label', 'Add a pile of ' + size + (size === 1 ? ' book' : ' books'));
      sizeButton.addEventListener('click', (function (pileSize) {
        return function () { addPile(pileSize); };
      })(size));
      sizeButtons.push(sizeButton);
      sizeGroup.appendChild(sizeButton);
    }

    undoButton.addEventListener('click', function () {
      if (solved) { return; }
      piles.pop();
      setMessage('', '');
      render();
    });
    clearButton.addEventListener('click', function () {
      if (solved) { return; }
      piles = [];
      setMessage('', '');
      render();
    });
    submitButton.addEventListener('click', submit);

    actions.appendChild(undoButton);
    actions.appendChild(clearButton);
    actions.appendChild(submitButton);

    wrap.appendChild(note);
    wrap.appendChild(arrangement);
    wrap.appendChild(books);
    wrap.appendChild(sizeGroup);
    wrap.appendChild(actions);
    wrap.appendChild(progress);
    wrap.appendChild(foundList);
    wrap.appendChild(message);
    container.appendChild(wrap);
    render();
  }

  Game.puzzles.partitions = {
    title: 'The Library Shelf',
    intro: 'Stack 5 books into piles that add up to exactly 5. Find all 7 different arrangements.',
    hints: [
      'Count by the size of the largest pile. Start with the arrangement that has a single pile of 5.',
      'Work through the largest pile first: start with 5, then 4 with a 1, then 3 with the rest split into 2 and 1 or 1 and 1 and 1, and so on. Never repeat an arrangement in a different order.',
      'Worked example with 3 books: the arrangements are 3, 2+1 and 1+1+1. Note that 2+1 and 1+2 count once. Follow the same idea with 5 books, starting with the largest pile.'
    ],
    mount: mount
  };
})();
