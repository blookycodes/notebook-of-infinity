window.Game = window.Game || {};

(function () {
  'use strict';

  var PAGE_ORDER = ['magicSquare', 'partitions', 'nestedRadical', 'taxicab', 'pi'];
  var FINAL_CODES = [139, 7, 3, 1729];
  var FINAL_CODE_LABELS = ['First code', 'Second code', 'Third code', 'Fourth code'];
  var MAX_HINTS = 3;
  var HUD_INTERVAL_MS = 1000;
  var LEADERBOARD_SIZE = 10;

  var app = null;
  var hudTimer = null;
  var modal = null;
  var returnFocus = null;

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

  // Formats total seconds as minutes and seconds, such as 3:05.
  function formatTime(totalSeconds) {
    var s = Math.floor(totalSeconds);
    var secs = s % 60;
    return Math.floor(s / 60) + ':' + (secs < 10 ? '0' : '') + secs;
  }

  // Returns true when the player has already solved the given puzzle.
  function isSolved(key) {
    return Game.state.getSolved().indexOf(key) !== -1;
  }

  // Stops the HUD clock so it cannot update a screen that was replaced.
  function stopHud() {
    if (hudTimer !== null) {
      clearInterval(hudTimer);
      hudTimer = null;
    }
  }

  // Writes play time and hint count into the HUD when it is on screen.
  function updateHud() {
    var time = app.querySelector('[data-hud-time]');
    var hints = app.querySelector('[data-hud-hints]');
    if (time) { time.textContent = 'Time ' + formatTime(Game.state.getSeconds()); }
    if (hints) { hints.textContent = 'Hints ' + Game.state.getHints(); }
  }

  // Starts the HUD clock for in-game screens.
  function startHud() {
    stopHud();
    updateHud();
    hudTimer = setInterval(updateHud, HUD_INTERVAL_MS);
  }

  // Closes the open dialog, removes its key handler, and returns focus to where it was opened.
  function closeModal() {
    if (!modal) { return; }
    document.removeEventListener('keydown', handleModalKey);
    if (modal.node.parentNode) { modal.node.parentNode.removeChild(modal.node); }
    modal = null;
    if (returnFocus && returnFocus.isConnected) {
      returnFocus.focus({ preventScroll: true });
    }
    returnFocus = null;
  }

  // Handles Escape to dismiss the dialog and keeps Tab focus inside it.
  function handleModalKey(event) {
    if (!modal) { return; }
    if (event.key === 'Escape') {
      event.preventDefault();
      modal.onDismiss();
      return;
    }
    if (event.key !== 'Tab') { return; }
    var items = modal.node.querySelectorAll('button:not([disabled]), input:not([disabled])');
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    var inside = modal.node.contains(active);
    if (event.shiftKey && (!inside || active === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!inside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }

  // Opens a dialog over the current screen; build fills its body and onDismiss runs on Escape.
  function openModal(titleText, build, onDismiss) {
    closeModal();
    returnFocus = document.activeElement;
    var backdrop = el('div', 'modal-backdrop');
    var dialog = el('div', 'modal panel');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'modal-title');
    var heading = el('h2', 'modal-title', titleText);
    heading.id = 'modal-title';
    heading.tabIndex = -1;
    var body = el('div', 'modal-body');
    dialog.appendChild(heading);
    dialog.appendChild(body);
    backdrop.appendChild(dialog);
    app.appendChild(backdrop);
    modal = { node: backdrop, onDismiss: onDismiss };
    document.addEventListener('keydown', handleModalKey);
    build(body);
    heading.focus({ preventScroll: true });
  }

  // Replaces the page content with a new screen and moves focus to its marked heading.
  function screen(build) {
    stopHud();
    closeModal();
    app.innerHTML = '';
    var section = el('section', 'screen');
    app.appendChild(section);
    build(section);
    var target = section.querySelector('[data-focus]');
    if (target) { target.focus({ preventScroll: true }); }
  }

  // Sets the scene background to an image once it loads, keeping a colour gradient until then.
  function applyBackground(stage, key) {
    var assets = Game.assets || {};
    var color = (assets.colors && assets.colors[key]) || '#222';
    stage.style.backgroundImage = 'linear-gradient(160deg, ' + color + ', #111)';
    var path = assets.bg && assets.bg[key];
    if (!path) { return; }
    var probe = new Image();
    probe.onload = function () {
      stage.style.backgroundImage = 'linear-gradient(rgba(10, 8, 5, 0.15), rgba(10, 8, 5, 0.4)), url("' + path + '")';
    };
    probe.src = path;
  }

  // Builds the speaker portrait directly from its image, avoiding a letter placeholder and background-image repaint.
  function buildPortrait(speaker, key, frame) {
    var side = key === 'player' ? 'portrait-right' : 'portrait-left';
    var wrap = el('div', 'portrait ' + side);
    var sheet = Game.assets && Game.assets.portraits && Game.assets.portraits[key];
    if (sheet && sheet.src) {
      var cols = sheet.cols || 1;
      var rows = sheet.rows || 1;
      var index = Math.max(0, Math.min(cols * rows - 1, frame || 0));
      var col = index % cols;
      var row = Math.floor(index / cols);
      if (cols === 1 && rows === 1) {
        var image = el('img', 'portrait-sprite');
        image.alt = speaker || '';
        image.decoding = 'async';
        image.loading = 'eager';
        if (key === 'ramanujan') { image.fetchPriority = 'high'; }
        image.src = sheet.src;
        wrap.appendChild(image);
      } else {
        var sprite = el('div', 'portrait-sprite');
        sprite.setAttribute('role', 'img');
        sprite.setAttribute('aria-label', speaker || '');
        sprite.style.backgroundSize = (cols * 100) + '% ' + (rows * 100) + '%';
        sprite.style.backgroundPosition = (cols > 1 ? (col / (cols - 1)) * 100 : 0) + '% ' + (rows > 1 ? (row / (rows - 1)) * 100 : 0) + '%';
        var probe = new Image();
        probe.onload = function () {
          sprite.style.backgroundImage = 'url("' + sheet.src + '")';
        };
        probe.src = sheet.src;
        wrap.appendChild(sprite);
      }
    }
    return wrap;
  }

  // Builds the scene stage with its background, HUD bar, and speaker portrait.
  function buildStage(line) {
    var stage = el('div', 'stage');
    applyBackground(stage, line.bg);
    var hud = el('div', 'hud');
    var sceneLabel = el('div', 'hud-scene');
    sceneLabel.setAttribute('role', 'group');
    sceneLabel.setAttribute('aria-label', 'Scene ' + line.scene + ': ' + line.sceneLabel);
    var sceneIndex = String(line.scene).padStart(2, '0');
    var sceneStamp = el('span', 'hud-scene-stamp', 'Field Note ' + sceneIndex);
    sceneStamp.setAttribute('aria-hidden', 'true');
    sceneLabel.appendChild(sceneStamp);
    sceneLabel.appendChild(el('span', 'hud-scene-title', line.sceneLabel));
    hud.appendChild(sceneLabel);
    var stats = el('div', 'hud-stats');
    var time = el('span');
    time.setAttribute('data-hud-time', '');
    var hints = el('span');
    hints.setAttribute('data-hud-hints', '');
    stats.appendChild(time);
    stats.appendChild(hints);
    stats.appendChild(makeButton('Notebook', 'hud-btn', openNotebook));
    stats.appendChild(makeButton('Pause', 'hud-btn', openPause));
    hud.appendChild(stats);
    stage.appendChild(hud);
    stage.appendChild(buildPortrait(line.speaker, line.portrait, line.frame));
    return stage;
  }

  // Renders an in-game screen: the scene stage followed by a panel filled by fillPanel.
  function inGameScreen(line, fillPanel) {
    screen(function (section) {
      section.appendChild(buildStage(line));
      var panel = el('div', 'panel');
      fillPanel(panel);
      section.appendChild(panel);
    });
    startHud();
  }

  // Returns a row with a Continue button, or Back to menu when the line has no next step.
  function buildContinueRow(line) {
    var row = el('div', 'actions');
    if (line.next) {
      row.appendChild(makeButton('Continue', 'btn btn-primary', function () { showLine(line.next); }));
    } else {
      row.appendChild(makeButton('Back to menu', 'btn', showMenu));
    }
    return row;
  }

  // Returns the action row for a dialogue line based on its fields.
  function buildLineActions(line) {
    var row = el('div', 'actions');
    if (line.finalDoor) {
      row.appendChild(makeButton('Open the final door', 'btn btn-primary', function () { openFinalDoor(line); }));
    } else if (line.puzzle && !isSolved(line.puzzle)) {
      row.appendChild(makeButton('Open the puzzle', 'btn btn-primary', function () { openPuzzle(line); }));
    } else if (line.choices && line.choices.length > 0) {
      line.choices.forEach(function (choice) {
        row.appendChild(makeButton(choice.label, 'btn', function () { showLine(choice.next); }));
      });
    } else if (line.end) {
      row.appendChild(makeButton('See your results', 'btn btn-primary', showResults));
    } else if (line.next) {
      row.appendChild(makeButton('Continue', 'btn btn-primary', function () { showLine(line.next); }));
    } else {
      row.appendChild(makeButton('Back to menu', 'btn', showMenu));
    }
    return row;
  }

  // Shows a dialogue line with the controls that continue, branch, or open a puzzle.
  function renderLine(line, note) {
    inGameScreen(line, function (panel) {
      var text = el('p', 'dialogue-text', line.text);
      text.tabIndex = -1;
      text.setAttribute('data-focus', '');
      panel.appendChild(el('p', 'speaker', line.speaker));
      panel.appendChild(text);
      if (note) { panel.appendChild(el('p', 'note', note)); }
      panel.appendChild(buildLineActions(line));
    });
  }

  // Unlocks a notebook page and returns a notice when the page is new.
  function unlockPage(pageId) {
    if (Game.state.getPages().indexOf(pageId) !== -1) { return ''; }
    Game.state.unlockPage(pageId);
    var page = (Game.pages || {})[pageId];
    return page ? 'New notebook page: ' + page.title + '.' : '';
  }

  // Shows the solved state of a puzzle or door with its code and a Continue button.
  function showSolved(line, revealText, note) {
    inGameScreen(line, function (panel) {
      var heading = el('h2', 'puzzle-title', 'Solved');
      heading.tabIndex = -1;
      heading.setAttribute('data-focus', '');
      panel.appendChild(heading);
      panel.appendChild(el('p', 'reveal', revealText));
      if (note) { panel.appendChild(el('p', 'note', note)); }
      panel.appendChild(buildContinueRow(line));
    });
  }

  // Opens a puzzle frame with its title, intro, hints, and close button, and wires its solve callback.
  function openPuzzle(line) {
    var puzzle = (Game.puzzles || {})[line.puzzle];
    inGameScreen(line, function (panel) {
      if (!puzzle) {
        panel.appendChild(el('p', 'puzzle-intro', 'This puzzle could not be loaded. You can continue the story.'));
        panel.appendChild(buildContinueRow(line));
        return;
      }

      var hintsShown = 0;
      var solvedOnce = false;
      var title = el('h2', 'puzzle-title', puzzle.title);
      title.tabIndex = -1;
      title.setAttribute('data-focus', '');
      var intro = el('p', 'puzzle-intro', puzzle.intro);
      var box = el('div', 'puzzle-box');
      var hintList = el('ol', 'hint-list');
      hintList.setAttribute('aria-label', 'Hints');
      var footer = el('div', 'puzzle-footer');
      var hintButton = makeButton('', 'btn', showNextHint);
      var counter = el('p', 'hint-count');
      var closeButton = makeButton('Close puzzle', 'btn', function () { renderLine(line); });
      footer.appendChild(hintButton);
      footer.appendChild(counter);
      footer.appendChild(closeButton);
      panel.appendChild(title);
      panel.appendChild(intro);
      panel.appendChild(box);
      panel.appendChild(hintList);
      panel.appendChild(footer);

      // Updates the hint button label and the total hints counter.
      function refreshHints() {
        counter.textContent = 'Hints used: ' + Game.state.getHints();
        hintButton.disabled = hintsShown >= MAX_HINTS;
        hintButton.textContent = hintsShown >= MAX_HINTS ? 'No more hints' : 'Hint ' + (hintsShown + 1) + ' of ' + MAX_HINTS;
      }

      // Reveals the next hint tier and records it in the run.
      function showNextHint() {
        if (hintsShown >= MAX_HINTS) { return; }
        hintsShown += 1;
        Game.state.addHint();
        hintList.appendChild(el('li', '', (puzzle.hints || [])[hintsShown - 1] || ''));
        refreshHints();
      }

      var ctx = {
        // Called once by the puzzle when it is fully solved; saves progress and shows the code.
        solve: function (revealText) {
          if (solvedOnce) { return; }
          solvedOnce = true;
          Game.state.markSolved(line.puzzle);
          var note = line.unlock ? unlockPage(line.unlock) : '';
          showSolved(line, revealText, note);
        },
        // Lets the puzzle close its own frame and return to the story line.
        close: function () { renderLine(line); }
      };

      refreshHints();
      try {
        puzzle.mount(box, ctx);
      } catch (error) {
        box.appendChild(el('p', 'form-msg', 'This puzzle could not load. Close it and try again.'));
      }
    });
  }

  // Opens the final vault frame where the four codes must be entered in order.
  function openFinalDoor(line) {
    inGameScreen(line, function (panel) {
      var title = el('h2', 'puzzle-title', 'The Final Vault');
      title.tabIndex = -1;
      title.setAttribute('data-focus', '');
      panel.appendChild(title);
      panel.appendChild(el('p', 'puzzle-intro', 'Enter the four codes in order. Your notebook pages show each one.'));

      var form = el('form', 'door-form');
      var inputs = [];
      FINAL_CODE_LABELS.forEach(function (labelText, index) {
        var field = el('div', 'field');
        var inputId = 'door-code-' + index;
        var label = el('label', 'field-label', labelText);
        label.htmlFor = inputId;
        var input = el('input', 'field-input');
        input.id = inputId;
        input.type = 'text';
        input.inputMode = 'numeric';
        input.autocomplete = 'off';
        input.maxLength = 6;
        field.appendChild(label);
        field.appendChild(input);
        form.appendChild(field);
        inputs.push(input);
      });

      var message = el('p', 'form-msg');
      message.setAttribute('role', 'status');
      form.appendChild(message);

      var actions = el('div', 'actions');
      var submit = el('button', 'btn btn-primary', 'Open the door');
      submit.type = 'submit';
      actions.appendChild(submit);
      actions.appendChild(makeButton('Close', 'btn', function () { renderLine(line); }));
      form.appendChild(actions);

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var allMatch = inputs.every(function (input, index) {
          var text = input.value.trim();
          return text !== '' && Number(text) === FINAL_CODES[index];
        });
        if (!allMatch) {
          message.textContent = 'Those codes do not open the door. Check your notebook pages and the order, then try again.';
          return;
        }
        showSolved(line, 'The vault door opens.', '');
      });
      panel.appendChild(form);
    });
  }

  // Opens the pause menu, which stops the timer until the player resumes.
  function openPause() {
    Game.state.pause();
    openModal('Paused', function (body) {
      body.appendChild(el('p', 'modal-text', 'Your progress is saved automatically. The timer is paused until you resume.'));
      var row = el('div', 'actions');
      row.appendChild(makeButton('Resume', 'btn btn-primary', resumeRun));
      row.appendChild(makeButton('Main menu', 'btn', goToMenuFromPause));
      body.appendChild(row);
    }, resumeRun);
  }

  // Resumes the run timer and closes the pause menu.
  function resumeRun() {
    Game.state.resume();
    closeModal();
  }

  // Closes the pause menu and returns to the main menu, keeping the saved run.
  function goToMenuFromPause() {
    closeModal();
    showMenu();
  }

  // Draws the notebook page list and the selected page inside the modal body.
  function renderNotebook(body, selectedId) {
    body.innerHTML = '';
    var unlocked = Game.state.getPages();
    var pages = Game.pages || {};
    var nav = el('nav', 'notebook-nav');
    nav.setAttribute('aria-label', 'Notebook pages');
    PAGE_ORDER.forEach(function (id, index) {
      var entry = pages[id];
      if (!entry) { return; }
      var isOpen = unlocked.indexOf(id) !== -1;
      var label = (index + 1) + '. ' + (isOpen ? entry.title : 'Locked page');
      var button = makeButton(label, 'btn', function () { renderNotebook(body, id); });
      button.disabled = !isOpen;
      if (selectedId === id) { button.setAttribute('aria-current', 'true'); }
      nav.appendChild(button);
    });
    body.appendChild(nav);

    var page = selectedId ? pages[selectedId] : null;
    if (!page) {
      body.appendChild(el('p', 'notebook-note', 'Choose an unlocked page to read it. Pages unlock as you solve puzzles and reach story moments.'));
      return;
    }
    var heading = el('h3', '', page.title);
    heading.tabIndex = -1;
    var content = el('div', 'notebook-page');
    content.appendChild(heading);
    content.appendChild(el('p', '', page.body));
    content.appendChild(el('p', '', 'Real fact: ' + page.fact));
    if (page.code) { content.appendChild(el('p', '', 'Code: ' + page.code)); }
    body.appendChild(content);
    heading.focus({ preventScroll: true });
  }

  // Opens the notebook of unlocked pages over the current scene.
  function openNotebook() {
    openModal('Your Notebook', function (body) {
      renderNotebook(body, null);
    }, closeModal);
  }

  // Shows a short message on a full screen with a button back to the menu.
  function showProblem(message) {
    screen(function (section) {
      var heading = el('h1', 'screen-title', 'Something went wrong');
      heading.tabIndex = -1;
      heading.setAttribute('data-focus', '');
      var panel = el('div', 'panel');
      panel.appendChild(el('p', '', message));
      var row = el('div', 'actions');
      row.appendChild(makeButton('Main menu', 'btn btn-primary', showMenu));
      panel.appendChild(row);
      section.appendChild(heading);
      section.appendChild(panel);
    });
  }

  // Moves the story to a line id, saves progress, unlocks pages, and renders the line.
  function showLine(id) {
    var lines = (Game.story && Game.story.lines) || {};
    var line = Object.prototype.hasOwnProperty.call(lines, id) ? lines[id] : null;
    if (!line) {
      showProblem('This part of the story could not be found. Your progress is saved, so you can return to the menu and continue.');
      return;
    }
    Game.state.save(id);
    var note = '';
    if (line.unlock && !line.puzzle) {
      note = unlockPage(line.unlock);
    }
    renderLine(line, note);
  }

  // Starts a new run with the given name and shows the opening line.
  function startNewGame(name) {
    Game.state.newGame(name);
    showLine(Game.story.start);
  }

  // Resumes the saved run at its last story line, or returns to the menu when none loads.
  function continueGame() {
    var saved = Game.state.load();
    if (!saved) {
      showMenu();
      return;
    }
    showLine(saved.line || Game.story.start);
  }

  // Shows the name entry form before starting a new run.
  function showNameEntry() {
    screen(function (section) {
      var heading = el('h1', 'screen-title', 'Who opens the notebook?');
      heading.tabIndex = -1;
      heading.setAttribute('data-focus', '');
      var panel = el('div', 'panel');
      var form = el('form', 'name-form');
      var label = el('label', 'field-label', 'Your name (up to 16 characters)');
      label.htmlFor = 'player-name';
      var input = el('input', 'field-input');
      input.id = 'player-name';
      input.type = 'text';
      input.maxLength = 16;
      input.autocomplete = 'off';
      var error = el('p', 'form-msg');
      error.setAttribute('role', 'status');
      form.appendChild(label);
      form.appendChild(input);
      if (Game.state.hasSave()) {
        form.appendChild(el('p', 'notebook-note', 'Starting a new game replaces your saved game.'));
      }
      form.appendChild(error);

      var row = el('div', 'actions');
      var start = el('button', 'btn btn-primary', 'Start');
      start.type = 'submit';
      row.appendChild(start);
      row.appendChild(makeButton('Back', 'btn', showMenu));
      form.appendChild(row);

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = input.value.trim();
        if (name === '') {
          error.textContent = 'Please type a name to start.';
          input.focus();
          return;
        }
        startNewGame(name);
      });
      panel.appendChild(form);
      section.appendChild(heading);
      section.appendChild(panel);
    });
  }

  // Opens the leaderboard screen.
  function showLeaderboard() {
    screen(function (section) {
      Game.leaderboard.show(section, showMenu);
    });
  }

  // Shows the rules, scoring, and controls.
  function showHowToPlay() {
    screen(function (section) {
      var heading = el('h1', 'screen-title', 'How to Play');
      heading.tabIndex = -1;
      heading.setAttribute('data-focus', '');
      var panel = el('div', 'panel');
      var list = el('ol', 'how-list');
      [
        'Read the dialogue and press Continue. Some lines ask you to choose.',
        'When the story asks, open a puzzle. Solve it to get a code and a new page in your Notebook.',
        'Stuck? Press Hint. Hints appear one at a time, and each one lowers your score.',
        'Open the Notebook at any time during a scene to review your pages and codes.',
        'At the final vault, enter the four codes in order: 139, 7, 3, 1729.',
        'Score = 1000, minus half your seconds, minus 75 for each hint. You get 3 stars for 2 hints or fewer, 2 stars for 5 or fewer, and 1 star otherwise.',
        'Your progress is saved in this browser. The timer pauses when the tab is hidden or the game is paused.'
      ].forEach(function (text) {
        list.appendChild(el('li', '', text));
      });
      panel.appendChild(list);
      var row = el('div', 'actions');
      row.appendChild(makeButton('Back to menu', 'btn btn-primary', showMenu));
      panel.appendChild(row);
      section.appendChild(heading);
      section.appendChild(panel);
    });
  }

  // Ends the run, saves its score, and shows the results.
  function showResults() {
    var result = Game.state.finish();
    if (!result) {
      showMenu();
      return;
    }
    screen(function (section) {
      var heading = el('h1', 'screen-title', 'The End');
      heading.tabIndex = -1;
      heading.setAttribute('data-focus', '');
      var panel = el('div', 'panel');
      panel.appendChild(el('p', '', 'Thank you for opening the notebook, ' + result.name + '.'));

      var list = el('dl', 'results-list');
      /** Adds one labelled value to the results list. */
      function addItem(label, valueNode) {
        var dt = el('dt', '', label);
        var dd = el('dd');
        dd.appendChild(valueNode);
        list.appendChild(dt);
        list.appendChild(dd);
      }
      addItem('Score', el('span', '', String(result.score)));
      var stars = el('span', 'stars', '\u2605'.repeat(result.stars) + '\u2606'.repeat(3 - result.stars));
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', result.stars + ' of 3 stars');
      addItem('Stars', stars);
      addItem('Time', el('span', '', formatTime(result.seconds)));
      addItem('Hints used', el('span', '', String(result.hints)));
      addItem('Rank', el('span', '', result.rank <= LEADERBOARD_SIZE ? '#' + result.rank : 'Not in the top ' + LEADERBOARD_SIZE));
      panel.appendChild(list);

      var row = el('div', 'actions');
      row.appendChild(makeButton('Leaderboard', 'btn', showLeaderboard));
      row.appendChild(makeButton('Main menu', 'btn btn-primary', showMenu));
      panel.appendChild(row);
      section.appendChild(heading);
      section.appendChild(panel);
    });
  }

  // Shows the main menu and pauses any unfinished run.
  function showMenu() {
    Game.state.pause();
    screen(function (section) {
      var hero = el('header', 'menu-hero');
      var heroCopy = el('div', 'menu-hero-copy');
      heroCopy.appendChild(el('p', 'menu-eyebrow', 'A story-driven escape room'));
      var title = el('h1', 'title', 'Notebook of Infinity');
      title.tabIndex = -1;
      title.setAttribute('data-focus', '');
      heroCopy.appendChild(title);
      heroCopy.appendChild(el('p', 'subtitle', 'Step into the world of Srinivasa Ramanujan, where every page holds a secret.'));
      hero.appendChild(heroCopy);
      hero.appendChild(el('span', 'hero-caption', 'MADRAS · CAMBRIDGE · 1919'));
      section.appendChild(hero);

      var hasSave = Game.state.hasSave();
      var menuFrame = el('div', 'menu-frame');
      var menuHeading = el('p', 'menu-section-label', hasSave ? 'Your story is waiting' : 'Begin your investigation');
      var menu = el('nav', 'menu');
      menu.setAttribute('aria-label', 'Main menu');
      if (hasSave) {
        menu.appendChild(makeButton('Continue', 'btn btn-primary', continueGame));
      }
      menu.appendChild(makeButton('New Game', hasSave ? 'btn' : 'btn btn-primary', showNameEntry));
      menu.appendChild(makeButton('Leaderboard', 'btn', showLeaderboard));
      menu.appendChild(makeButton('How to Play', 'btn', showHowToPlay));
      menuFrame.appendChild(menuHeading);
      menuFrame.appendChild(menu);
      section.appendChild(menuFrame);
    });
  }

  // Looks up the app element and shows the main menu.
  function start() {
    app = document.getElementById('app');
    if (!app) { return; }
    showMenu();
  }

  Game.engine = { start: start };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { Game.engine.start(); });
  } else {
    Game.engine.start();
  }
})();
