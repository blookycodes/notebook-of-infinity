window.Game = window.Game || {};

(function () {
  'use strict';

  var SCENES = {
    1: { bg: 'office', label: 'Madras Port Trust Office, 1912' },
    2: { bg: 'library', label: 'Trinity College Library, Cambridge, 1914' },
    3: { bg: 'infinity', label: 'The Study of Infinity' },
    4: { bg: 'hospital', label: 'Putney Hospital, 1918' },
    5: { bg: 'vault', label: 'The Final Vault' }
  };
  var PORTRAITS = { Ramanujan: 'ramanujan', Hardy: 'hardy', Player: 'player' };
  var lines = {};

  // Adds one dialogue line; extra holds optional fields such as choices, puzzle, unlock, finalDoor, or end.
  function addLine(id, scene, speaker, text, next, extra) {
    var entry = {
      scene: scene,
      sceneLabel: SCENES[scene].label,
      bg: SCENES[scene].bg,
      speaker: speaker,
      portrait: PORTRAITS[speaker],
      text: text,
      next: next
    };
    Object.keys(extra || {}).forEach(function (key) {
      entry[key] = extra[key];
    });
    lines[id] = entry;
  }

  // Scene 1: the Madras office.
  addLine('m_01', 1, 'Ramanujan', 'Welcome. You hold my notebook, sealed since 1919. Let us go back to where my story began: Madras, 1912.', 'm_02');
  addLine('m_02', 1, 'Player', 'The Madras Port Trust? You worked there as a clerk?', 'm_03');
  addLine('m_03', 1, 'Ramanujan', 'Yes. By day I kept the port\'s accounts. By night I filled pages with numbers, and slowly, people began to notice.', 'm_04');
  addLine('m_04', 1, 'Player', 'Where do we start?', null, {
    choices: [
      { label: 'Ask about his numbers', next: 'm_05a' },
      { label: 'Ask about the office', next: 'm_05b' }
    ]
  });
  addLine('m_05a', 1, 'Ramanujan', 'I loved magic squares: grids where every row, column and diagonal adds up to the same total.', 'm_06');
  addLine('m_05b', 1, 'Ramanujan', 'Ledgers, ink bottles and a desk by the window. Even here, numbers were hiding everywhere.', 'm_06');
  addLine('m_06', 1, 'Ramanujan', 'Look at the top row of my square: 22, 12, 18, 87. My birth date, 22 December 1887, is hidden there.', 'm_07');
  addLine('m_07', 1, 'Ramanujan', 'Fill in the three missing cells so that every line adds up to the same total. That total opens the safe.', 'm_08');
  addLine('m_08', 1, 'Player', 'Let me try the safe.', 'm_09', { puzzle: 'magicSquare', unlock: 'magicSquare' });

  // Scene 2: the Cambridge library.
  addLine('m_09', 2, 'Ramanujan', 'Cambridge, 1914. In 1913 I had written to a mathematician named G. H. Hardy. His reply changed my life.', 'm_10');
  addLine('m_10', 2, 'Hardy', 'Your letter was full of results I had never seen. I knew at once that we had to work together.', 'm_11');
  addLine('m_11', 2, 'Player', 'So you invited him to Cambridge?', 'm_12');
  addLine('m_12', 2, 'Hardy', 'Together with others, I helped arrange it. He sailed from India and reached England in 1914.', 'm_13');
  addLine('m_13', 2, 'Ramanujan', 'It was a long journey, far from home. But mathematics gave me a common language with new friends.', 'm_14');
  addLine('m_14', 2, 'Hardy', 'We worked on partitions: the different ways to write a number as a sum.', null, {
    choices: [
      { label: 'Ask Hardy about teamwork', next: 'm_14a' },
      { label: 'Ask Ramanujan about partitions', next: 'm_14b' }
    ]
  });
  addLine('m_14a', 2, 'Hardy', 'I brought proofs. He brought ideas. Neither of us could have done it alone.', 'm_15');
  addLine('m_14b', 2, 'Ramanujan', 'Counting sums can feel like a game, yet it hides deep patterns in numbers.', 'm_15');
  addLine('m_15', 2, 'Ramanujan', 'For example, 4 can be written as 4, 3+1, 2+2, 2+1+1 or 1+1+1+1. That makes 5 partitions.', 'm_16');
  addLine('m_16', 2, 'Hardy', 'Now count the partitions of 5. The answer is the shelf code.', 'm_17');
  addLine('m_17', 2, 'Player', 'Let me try.', 'm_18', { puzzle: 'partitions', unlock: 'partitions' });

  // Scene 3: the Study of Infinity.
  addLine('m_18', 3, 'Ramanujan', 'Now we enter the Study of Infinity. It is not a real room, only a symbol for endless mathematics.', 'm_19');
  addLine('m_19', 3, 'Player', 'A staircase of expressions, climbing forever...', 'm_20');
  addLine('m_20', 3, 'Ramanujan', 'Each step hides a pattern. A nested radical is a square root inside another square root, inside another.', 'm_21');
  addLine('m_21', 3, 'Ramanujan', 'Imagine the pattern repeating forever. Strangely, it settles toward one fixed number.', 'm_22');
  addLine('m_22', 3, 'Player', 'How can something endless have an answer?', null, {
    choices: [
      { label: 'Ask for a simple example', next: 'm_22a' },
      { label: 'Ask what settles means', next: 'm_22b' }
    ]
  });
  addLine('m_22a', 3, 'Ramanujan', 'Think of 1 + 1/2 + 1/4 + ... Each step adds less, and the total creeps toward 2.', 'm_23');
  addLine('m_22b', 3, 'Ramanujan', 'It means each new layer changes the value less and less, until the change is almost nothing.', 'm_23');
  addLine('m_23', 3, 'Ramanujan', 'Each step uses one simple identity: n squared equals 1 plus (n minus 1) times (n plus 1).', 'm_24');
  addLine('m_24', 3, 'Ramanujan', 'Fill in the missing number on every stone step. Each step is a finite piece of the staircase.', 'm_25');
  addLine('m_25', 3, 'Player', 'Time to climb.', 'm_26', { puzzle: 'nestedRadical', unlock: 'nestedRadical' });

  // Scene 4: the hospital in Putney.
  addLine('m_26', 4, 'Ramanujan', 'England, 1918. I was ill and resting in a hospital in Putney, but my mind kept working.', 'm_27');
  addLine('m_27', 4, 'Player', 'Even in bed, you thought about numbers?', 'm_28');
  addLine('m_28', 4, 'Ramanujan', 'Always. Numbers were old friends, and they never left me.', 'm_29');
  addLine('m_29', 4, 'Hardy', 'I came to visit by taxi. I remarked that its number, 1729, seemed rather dull.', 'm_30');
  addLine('m_30', 4, 'Ramanujan', 'Dull? No, it is a very interesting number. Hardy told this story later, so think of it as a retelling.', 'm_31');
  addLine('m_31', 4, 'Player', 'What makes 1729 so special?', null, {
    choices: [
      { label: 'Ask Hardy to explain', next: 'm_31a' },
      { label: 'Ask Ramanujan to explain', next: 'm_31b' }
    ]
  });
  addLine('m_31a', 4, 'Hardy', 'It is the smallest number that is a sum of two positive cubes in two different ways.', 'm_32');
  addLine('m_31b', 4, 'Ramanujan', 'Two different pairs of cubes meet at the same number. Numbers love surprises.', 'm_32');
  addLine('m_32', 4, 'Hardy', '1729 = 1 cubed + 12 cubed, and also 9 cubed + 10 cubed. Now you know why it is famous.', 'm_33');
  addLine('m_33', 4, 'Ramanujan', 'Find two different pairs of cubes that add up to 1729. The number itself is the door code.', 'm_34');
  addLine('m_34', 4, 'Player', 'I think I can find them.', 'm_35', { puzzle: 'taxicab', unlock: 'taxicab' });

  // Scene 5: the final vault.
  addLine('m_35', 5, 'Ramanujan', 'You have four codes: 139, 7, 3 and 1729. Together they open the final vault.', 'm_36');
  addLine('m_36', 5, 'Player', 'The door has four locks. Does the order matter?', null, {
    choices: [
      { label: 'Follow the journey', next: 'm_36a' },
      { label: 'Trust the notebook', next: 'm_36b' }
    ]
  });
  addLine('m_36a', 5, 'Ramanujan', 'Yes. Follow the path we walked, from the first memory to the last.', 'm_37');
  addLine('m_36b', 5, 'Ramanujan', 'A good idea. The notebook remembers the order of our steps.', 'm_37');
  addLine('m_37', 5, 'Ramanujan', 'Enter them in order: 139, 7, 3, then 1729.', 'm_38');
  addLine('m_38', 5, 'Player', 'Here goes.', 'm_39', { finalDoor: true });
  addLine('m_39', 5, 'Ramanujan', 'The vault opens. Inside is the last secret: mathematics grows when people share it.', 'm_40');
  addLine('m_40', 5, 'Ramanujan', 'In 1914 I published formulas for calculating pi that converge astonishingly fast.', 'm_41', { unlock: 'pi' });
  addLine('m_41', 5, 'Hardy', 'One term of one of his series gives 3.14159273, about eight correct digits of pi.', 'm_42');
  addLine('m_42', 5, 'Ramanujan', 'I returned to India in 1919 and died in 1920. My ideas live on. Keep exploring.', null, { end: true });

  Game.story = {
    start: 'm_01',
    lines: lines
  };
})();
