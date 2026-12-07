window.Game = window.Game || {};
Game.assets = {
  backgrounds: {
    office: "assets/backgrounds/office.jpg",
    library: "assets/backgrounds/library.jpg",
    infinity: "assets/backgrounds/infinity_study.jpg",
    hospital: "assets/backgrounds/hospital.jpg",
    vault: "assets/backgrounds/vault.jpg"
  },
  portraits: {
    ramanujan: "assets/portraits/ramanujan.png",
    hardy: "assets/portraits/hardy.png",
    player: "assets/portraits/player.png"
  },
  audio: {
    ambient: "assets/audio/ambient.mp3",
    click: "assets/audio/click.mp3",
    chime: "assets/audio/chime.mp3"
  },
  fallbackColors: {
    office: "#5a4129", library: "#3e2c1d", infinity: "#0e1a3d",
    hospital: "#6d6a5c", vault: "#2d2a26"
  },
  missing: {},
  // Applies a background to an element; falls back to a gradient if the image fails.
  applyBackground: function (el, id) {
    var path = Game.assets.backgrounds[id], fb = Game.assets.fallbackColors[id] || "#222";
    el.style.background = "linear-gradient(160deg," + fb + ",#111)";
    if (!path) return;
    var img = new Image();
    img.onload = function () {
      el.style.background = "url('" + path + "') center/cover no-repeat";
    };
    img.onerror = function () { Game.assets.missing[path] = true; };
    img.src = path;
  },
  // Sets a portrait <img>; hides it if the file is missing.
  applyPortrait: function (imgEl, id) {
    var path = Game.assets.portraits[id];
    if (!path) { imgEl.style.visibility = "hidden"; return; }
    imgEl.style.visibility = "visible";
    imgEl.onerror = function () { imgEl.style.visibility = "hidden"; Game.assets.missing[path] = true; };
    imgEl.src = path;
  },
  // Optional audio: never throws.
  play: function (id) {
    try {
      var p = Game.assets.audio[id]; if (!p) return null;
      var a = new Audio(p); a.onerror = function () {};
      var r = a.play(); if (r && r.catch) r.catch(function () {});
      return a;
    } catch (e) { return null; }
  }
};
