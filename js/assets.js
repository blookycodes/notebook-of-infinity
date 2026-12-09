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
    portraits: {
      ramanujan: 'assets/ramanujan.png',
      hardy: 'assets/hardy.png',
      player: 'assets/player.png'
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
