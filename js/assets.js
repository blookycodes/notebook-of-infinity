window.Game = window.Game || {};

(function () {
  'use strict';

  // Image paths and fallback colours. A missing image never breaks the game: the engine shows the colour and an initial instead.
  Game.assets = {
    bg: {
      office: 'assets/office.jpg',
      library: 'assets/library.jpg',
      infinity: 'assets/infinity.jpg',
      hospital: 'assets/hospital.jpg',
      vault: 'assets/vault.jpg'
    },
    // Portraits: cols/rows describe the sprite sheet layout (frames read left to right, top to bottom; frame 0 is the top-left).
    // The current images are single portraits, so each uses cols: 1, rows: 1. Change these if a multi-frame sheet is uploaded.
    portraits: {
      ramanujan: { src: 'assets/ramanujan.png', cols: 1, rows: 1 },
      hardy: { src: 'assets/hardy.png', cols: 1, rows: 1 },
      player: { src: 'assets/player.png', cols: 1, rows: 1 }
    },
    colors: {
      office: '#5a4129',
      library: '#3e2c1d',
      infinity: '#0e1a3d',
      hospital: '#6d6a5c',
      vault: '#2d2a26'
    }
  };
})();
