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
    // Portrait sheets: each frame is 312 x 341 px, read left to right, top to bottom. Frame 0 is the top-left.
    portraits: {
      ramanujan: { src: 'assets/ramanujan.png', cols: 3, rows: 3 },
      hardy: { src: 'assets/hardy.png', cols: 3, rows: 3 },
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
