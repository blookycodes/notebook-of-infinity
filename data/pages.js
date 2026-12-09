window.Game = window.Game || {};

(function () {
  'use strict';

  Game.pages = {
    magicSquare: {
      title: 'Ramanujan\'s Magic Square',
      body: 'A magic square is a grid of numbers where every row, column and diagonal adds up to the same total. Ramanujan\'s square adds up to 139, and its top row, 22, 12, 18, 87, spells out his birth date. Each row of the puzzle had exactly one missing number, so every blank could be worked out from the total.',
      fact: 'Ramanujan was born on 22 December 1887 and worked as a clerk at the Madras Port Trust.',
      code: '139',
      scene: 1
    },
    partitions: {
      title: 'Partitions of Five',
      body: 'A partition of a number is a way to write it as a sum of positive whole numbers, where the order does not matter. The number 5 has 7 partitions: 5, 4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1 and 1+1+1+1+1. Counting partitions looks simple, but it hides deep patterns in numbers.',
      fact: 'Ramanujan wrote to G. H. Hardy in 1913 and travelled to Cambridge in 1914.',
      code: '7',
      scene: 2
    },
    nestedRadical: {
      title: 'Infinite Nested Radicals',
      body: 'A nested radical has square roots inside other square roots. Add one more layer forever and each new layer changes the value less than the last, so the endless chain settles to a fixed number. The famous nested radical equals exactly 3. Each puzzle step uses n squared = 1 + (n - 1)(n + 1).',
      fact: 'In 1911 Ramanujan posed a nested radical problem in the Journal of the Indian Mathematical Society, and its answer is 3.',
      code: '3',
      scene: 3
    },
    taxicab: {
      title: 'The Number 1729',
      body: '1729 is the smallest number that can be written as a sum of two positive cubes in two different ways: 1 cubed + 12 cubed, and 9 cubed + 10 cubed. Numbers like this are now called taxicab numbers, after the taxi in Hardy\'s story.',
      fact: 'Hardy told the story of visiting Ramanujan in hospital by taxi and remarking that its number, 1729, seemed dull.',
      code: '1729',
      scene: 4
    },
    pi: {
      title: 'Ramanujan and Pi',
      body: 'In 1914 Ramanujan published formulas for calculating pi. Each term of his series adds about eight correct digits, so it converges much faster than older methods. Formulas inspired by his work are still used to calculate pi to trillions of digits.',
      fact: 'The Chudnovsky brothers used a formula inspired by Ramanujan\'s series to set world records for calculating pi.'
    }
  };
})();
