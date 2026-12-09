window.Game = window.Game || {};

(function () {
  'use strict';

  var SAVE_KEY = 'rne_save';
  var RUNS_KEY = 'rne_runs';
  var LAST_PRESETS_KEY = 'rne_last_presets';
  var MAX_RUNS = 10;
  var NAME_LIMIT = 16;
  var SAVE_EVERY_TICKS = 15;
  var CLOCK_MS = 1000;

  var memory = {};
  var current = null;
  var paused = false;
  var clock = null;
  var ticks = 0;

  // Returns a stored string from localStorage, falling back to memory when storage is blocked.
  function storageGet(key) {
    try {
      var value = window.localStorage.getItem(key);
      if (value !== null) { return value; }
    } catch (error) {
      // Storage is blocked; the memory copy below is used instead.
    }
    return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
  }

  // Stores a string in localStorage and in memory.
  function storageSet(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Storage is blocked or full; the memory copy keeps the session working.
    }
  }

  // Removes a stored value from localStorage and memory.
  function storageRemove(key) {
    delete memory[key];
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      // Nothing to remove when storage is blocked.
    }
  }

  // Reads and parses a stored JSON value, returning null when missing or broken.
  function readJson(key) {
    var raw = storageGet(key);
    if (raw === null) { return null; }
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  // Pads a number to two digits.
  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  // Returns today's date as YYYY-MM-DD in local time.
  function todayText() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  // Returns a trimmed player name within the length limit, or Player when blank.
  function cleanName(name) {
    var text = typeof name === 'string' ? name.trim() : '';
    return text.slice(0, NAME_LIMIT) || 'Player';
  }

  // Returns a non-negative number, or zero for anything invalid.
  function toNonNegative(value) {
    var n = Number(value);
    return isFinite(n) && n > 0 ? n : 0;
  }

  // Returns the first story line id, or null when the story is missing.
  function startLine() {
    return (Game.story && Game.story.start) || null;
  }

  // Keeps only string entries from a saved list.
  function stringList(value) {
    if (!Array.isArray(value)) { return []; }
    return value.filter(function (item) { return typeof item === 'string'; });
  }

  // Keeps only whole, non-negative preset numbers from a saved map of puzzle keys.
  function presetMap(value) {
    var result = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) { return result; }
    Object.keys(value).forEach(function (key) {
      var n = Number(value[key]);
      if (isFinite(n) && n >= 0 && Math.floor(n) === n) { result[key] = n; }
    });
    return result;
  }

  // Picks a random preset for every puzzle, avoiding the preset used in the previous run when there is a choice.
  function pickPresets() {
    var last = presetMap(readJson(LAST_PRESETS_KEY));
    var chosen = {};
    var puzzles = Game.puzzles || {};
    Object.keys(puzzles).forEach(function (key) {
      var count = Array.isArray(puzzles[key].presets) ? puzzles[key].presets.length : 0;
      if (count <= 1) {
        chosen[key] = 0;
        return;
      }
      var options = [];
      for (var i = 0; i < count; i += 1) {
        if (i !== last[key]) { options.push(i); }
      }
      chosen[key] = options[Math.floor(Math.random() * options.length)];
    });
    storageSet(LAST_PRESETS_KEY, JSON.stringify(chosen));
    return chosen;
  }

  // Converts a saved run object into a complete state object with safe defaults.
  function normalizeSave(raw) {
    return {
      name: cleanName(raw.name),
      line: typeof raw.line === 'string' ? raw.line : null,
      solved: stringList(raw.solved),
      pages: stringList(raw.pages),
      hints: toNonNegative(raw.hints),
      seconds: toNonNegative(raw.seconds),
      // Saves from before presets existed have none, so they keep the original puzzles (preset 0).
      presets: presetMap(raw.presets)
    };
  }

  // Orders runs by highest score first, then by fewest seconds.
  function compareRuns(a, b) {
    return (b.score - a.score) || (a.seconds - b.seconds);
  }

  // Reads the saved leaderboard and returns it sorted and cleaned.
  function readRuns() {
    var raw = readJson(RUNS_KEY);
    if (!Array.isArray(raw)) { return []; }
    return raw
      .filter(function (run) { return run && typeof run === 'object'; })
      .map(function (run) {
        return {
          name: cleanName(run.name),
          date: typeof run.date === 'string' ? run.date : '',
          seconds: toNonNegative(run.seconds),
          hints: toNonNegative(run.hints),
          stars: toNonNegative(run.stars),
          score: toNonNegative(run.score)
        };
      })
      .sort(compareRuns);
  }

  // Writes the current run to the save slot.
  function persist() {
    if (current) {
      storageSet(SAVE_KEY, JSON.stringify(current));
    }
  }

  // Starts the one-second clock that counts unpaused, visible play time.
  function startClock() {
    if (clock !== null) { return; }
    clock = setInterval(function () {
      if (!current || paused || document.hidden) { return; }
      current.seconds += 1;
      ticks += 1;
      if (ticks % SAVE_EVERY_TICKS === 0) { persist(); }
    }, CLOCK_MS);
  }

  // Starts a fresh run with the given player name and saves it.
  function newGame(name) {
    current = {
      name: cleanName(name),
      line: startLine(),
      solved: [],
      pages: [],
      hints: 0,
      seconds: 0,
      presets: pickPresets()
    };
    paused = false;
    ticks = 0;
    startClock();
    persist();
  }

  // Returns true when a saved run exists.
  function hasSave() {
    var saved = readJson(SAVE_KEY);
    return saved !== null && typeof saved === 'object' && !Array.isArray(saved);
  }

  // Loads the saved run, resumes its timer, and returns it or null.
  function load() {
    var raw = readJson(SAVE_KEY);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { return null; }
    current = normalizeSave(raw);
    paused = false;
    ticks = 0;
    startClock();
    return current;
  }

  // Records the story line the player is on and saves it.
  function save(lineId) {
    if (!current) { return; }
    current.line = lineId;
    persist();
  }

  // Marks a puzzle as solved and saves it.
  function markSolved(key) {
    if (!current || current.solved.indexOf(key) !== -1) { return; }
    current.solved.push(key);
    persist();
  }

  // Unlocks a notebook page and saves it.
  function unlockPage(pageId) {
    if (!current || current.pages.indexOf(pageId) !== -1) { return; }
    current.pages.push(pageId);
    persist();
  }

  // Returns a copy of the solved puzzle keys for this run.
  function getSolved() {
    return current ? current.solved.slice() : [];
  }

  // Returns a copy of the unlocked notebook page ids for this run.
  function getPages() {
    return current ? current.pages.slice() : [];
  }

  // Adds one hint to the run, saves it, and returns the new total.
  function addHint() {
    if (!current) { return 0; }
    current.hints += 1;
    persist();
    return current.hints;
  }

  // Returns the preset number chosen for a puzzle in this run, or 0 when none was chosen.
  function getPreset(key) {
    return current && current.presets && typeof current.presets[key] === 'number' ? current.presets[key] : 0;
  }

  // Returns the number of hints used in this run.
  function getHints() {
    return current ? current.hints : 0;
  }

  // Returns the whole seconds played in this run.
  function getSeconds() {
    return current ? Math.floor(current.seconds) : 0;
  }

  // Returns the player name for this run.
  function getName() {
    return current ? current.name : '';
  }

  // Pauses the run timer.
  function pause() {
    if (current) { paused = true; }
  }

  // Resumes the run timer.
  function resume() {
    if (current) { paused = false; }
  }

  // Ends the run, saves its score to the leaderboard, and returns the result.
  function finish() {
    if (!current) { return null; }
    var seconds = Math.floor(current.seconds);
    var hints = current.hints;
    var score = Math.max(0, Math.round(1000 - seconds / 2 - 75 * hints));
    var stars = 1;
    if (hints <= 2) {
      stars = 3;
    } else if (hints <= 5) {
      stars = 2;
    }
    var run = {
      name: current.name,
      date: todayText(),
      seconds: seconds,
      hints: hints,
      stars: stars,
      score: score
    };
    var runs = readRuns();
    runs.push(run);
    runs.sort(compareRuns);
    var rank = runs.indexOf(run) + 1;
    storageSet(RUNS_KEY, JSON.stringify(runs.slice(0, MAX_RUNS)));
    storageRemove(SAVE_KEY);
    current = null;
    paused = false;
    return {
      name: run.name,
      seconds: seconds,
      hints: hints,
      stars: stars,
      score: score,
      rank: rank
    };
  }

  // Returns the top saved runs, best first.
  function getRuns() {
    return readRuns().slice(0, MAX_RUNS);
  }

  // Deletes every saved leaderboard entry.
  function clearRuns() {
    storageRemove(RUNS_KEY);
  }

  Game.state = {
    newGame: newGame,
    hasSave: hasSave,
    load: load,
    save: save,
    markSolved: markSolved,
    unlockPage: unlockPage,
    getSolved: getSolved,
    getPages: getPages,
    addHint: addHint,
    getHints: getHints,
    getPreset: getPreset,
    getSeconds: getSeconds,
    getName: getName,
    pause: pause,
    resume: resume,
    finish: finish,
    getRuns: getRuns,
    clearRuns: clearRuns
  };
})();
