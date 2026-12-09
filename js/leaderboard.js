window.Game = window.Game || {};

(function () {
  'use strict';

  var NOTE = 'Scores are saved only in this browser on this device. Clearing browser data or using a private window removes them.';
  var MAX_STARS = 3;

  // Creates an element with an optional class name and text content.
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  // Creates a button with the given class that runs onClick when pressed.
  function makeButton(label, className, onClick) {
    var button = el('button', className, label);
    button.type = 'button';
    button.addEventListener('click', onClick);
    return button;
  }

  // Pads a number to two digits.
  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  // Formats total seconds as minutes and seconds, such as 3:05.
  function formatTime(totalSeconds) {
    var s = Math.floor(totalSeconds);
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }

  // Builds the star rating cell with a readable label for screen readers.
  function starsNode(count) {
    var span = el('span', 'stars', '\u2605'.repeat(count) + '\u2606'.repeat(MAX_STARS - count));
    span.setAttribute('role', 'img');
    span.setAttribute('aria-label', count + ' of ' + MAX_STARS + ' stars');
    return span;
  }

  // Builds the leaderboard table for the given runs.
  function buildTable(runs) {
    var wrap = el('div', 'lb-wrap');
    var table = el('table', 'lb-table');
    var caption = el('caption', 'visually-hidden', 'Top runs on this device');
    table.appendChild(caption);

    var head = el('thead');
    var headRow = el('tr');
    ['Rank', 'Name', 'Score', 'Stars', 'Time', 'Hints', 'Date'].forEach(function (label) {
      var th = el('th', '', label);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    });
    head.appendChild(headRow);
    table.appendChild(head);

    var body = el('tbody');
    runs.forEach(function (run, index) {
      var row = el('tr');
      row.appendChild(el('td', '', String(index + 1)));
      row.appendChild(el('td', '', run.name));
      row.appendChild(el('td', '', String(run.score)));
      var starCell = el('td');
      starCell.appendChild(starsNode(run.stars));
      row.appendChild(starCell);
      row.appendChild(el('td', '', formatTime(run.seconds)));
      row.appendChild(el('td', '', String(run.hints)));
      row.appendChild(el('td', '', run.date));
      body.appendChild(row);
    });
    table.appendChild(body);
    wrap.appendChild(table);
    return wrap;
  }

  // Draws the leaderboard into container, with a two-step clear action and a back button.
  function show(container, onBack) {
    container.innerHTML = '';
    var title = el('h1', 'screen-title', 'Leaderboard');
    title.tabIndex = -1;
    var panel = el('div', 'panel');
    container.appendChild(title);
    container.appendChild(panel);
    var confirming = false;

    // Redraws the panel for the current state of the leaderboard.
    function draw() {
      panel.innerHTML = '';
      panel.appendChild(el('p', 'lb-note', NOTE));
      var runs = Game.state.getRuns();
      if (runs.length === 0) {
        panel.appendChild(el('p', '', 'No finished runs yet. Finish the game to see your score here.'));
      } else {
        panel.appendChild(buildTable(runs));
      }

      var actions = el('div', 'lb-actions');
      if (confirming) {
        var confirm = el('div', 'lb-confirm');
        confirm.setAttribute('role', 'group');
        confirm.setAttribute('aria-label', 'Confirm deleting scores');
        confirm.appendChild(el('p', '', 'Delete all saved scores on this device? This cannot be undone.'));
        confirm.appendChild(makeButton('Yes, delete all', 'btn btn-primary', function () {
          Game.state.clearRuns();
          confirming = false;
          draw();
          title.focus({ preventScroll: true });
        }));
        confirm.appendChild(makeButton('Cancel', 'btn', function () {
          confirming = false;
          draw();
        }));
        actions.appendChild(confirm);
      } else {
        var clear = makeButton('Clear scores', 'btn', function () {
          confirming = true;
          draw();
        });
        clear.disabled = runs.length === 0;
        actions.appendChild(clear);
      }
      actions.appendChild(makeButton('Back to menu', 'btn', onBack));
      panel.appendChild(actions);
    }

    draw();
    title.focus({ preventScroll: true });
  }

  Game.leaderboard = { show: show };
})();
