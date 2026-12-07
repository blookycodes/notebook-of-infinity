window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};
Game.story = Game.story || {};
Game.pages = Game.pages || {};

// Story graph: Game.story.start = first node id; Game.story.nodes[id] = entry.
// Entry fields: id, bg, speaker, portrait, text, next, choices[{label,next}], puzzle, unlock.
(function () {
  var nodes = {};
  var P = { Ramanujan: "ramanujan", Hardy: "hardy", Player: "player" };
  function N(id, bg, sp, text, next, extra) {
    var e = { id: id, bg: bg, speaker: sp, portrait: P[sp], text: text, next: next };
    for (var k in (extra || {})) e[k] = extra[k];
    nodes[id] = e;
  }

  // Scene 1 - Madras Port Trust Office, 1912
  N("s1_01", "office", "Ramanujan", "Welcome. You hold my notebook, sealed since 1919. Let us visit where my story began: Madras, 1912.", "s1_02");
  N("s1_02", "office", "Player", "The Madras Port Trust? You worked here as a clerk?", "s1_03");
  N("s1_03", "office", "Ramanujan", "Yes. By day I kept accounts. By night I filled pages with numbers. Slowly, people began to notice.", "s1_04");
  N("s1_04", "office", "Ramanujan", "A note: this is a story told in memory. The puzzles are our own, not pages from my real notebook.", "s1_05");
  N("s1_05", "office", "Player", "Where do we start?", "s1_06", { choices: [
    { label: "Ask about his numbers", next: "s1_05a" },
    { label: "Ask about the office", next: "s1_05b" } ] });
  N("s1_05a", "office", "Ramanujan", "I loved magic squares, grids where every row, column and diagonal gives the same total.", "s1_06");
  N("s1_05b", "office", "Ramanujan", "Ledgers, ink bottles, and a desk by the window. Even here, numbers were hiding everywhere.", "s1_06");
  N("s1_06", "office", "Ramanujan", "Fun fact: I was born on 22 December 1887. A square can hide that date, 22-12-18-87, in its top row!", "s1_07");
  N("s1_07", "office", "Ramanujan", "Fill the missing cells so every line adds up to the same total. That total opens the safe.", "s1_08");
  N("s1_08", "office", "Ramanujan", "Go on. Try the safe.", "s2_01", { puzzle: "magicSquare", unlock: "notebook_page_01" });

  // Scene 2 - Trinity College Library, 1914
  N("s2_01", "library", "Ramanujan", "Cambridge, 1914. In 1913 I had written to a mathematician named G. H. Hardy. He answered.", "s2_02");
  N("s2_02", "library", "Hardy", "Ah, you must be the new visitor. Ramanujan's letter arrived full of results I had never seen.", "s2_03");
  N("s2_03", "library", "Player", "So you invited him to Cambridge?", "s2_04");
  N("s2_04", "library", "Hardy", "Together with others, I helped arrange it. He sailed from India and reached England in 1914.", "s2_05");
  N("s2_05", "library", "Ramanujan", "It was a long journey, far from home. But mathematics gave me a common language with new friends.", "s2_06");
  N("s2_06", "library", "Hardy", "We worked on partitions: the different ways to write a number as a sum.", "s2_07", { choices: [
    { label: "Ask Hardy about teamwork", next: "s2_06a" },
    { label: "Ask Ramanujan about partitions", next: "s2_06b" } ] });
  N("s2_06a", "library", "Hardy", "I brought proofs. He brought ideas. Neither of us could have done it alone.", "s2_07");
  N("s2_06b", "library", "Ramanujan", "Counting sums can feel like a game. Yet it hides deep patterns about numbers.", "s2_07");
  N("s2_07", "library", "Ramanujan", "For example, 4 = 4 = 3+1 = 2+2 = 2+1+1 = 1+1+1+1. That is 5 partitions.", "s2_08");
  N("s2_08", "library", "Hardy", "Now count the partitions of 5. The answer is the safe code.", "s2_09");
  N("s2_09", "library", "Player", "Let me try.", "s3_01", { puzzle: "partitions", unlock: "notebook_page_02" });

  // Scene 3 - The Study of Infinity (symbolic)
  N("s3_01", "infinity", "Ramanujan", "Now we enter the Study of Infinity. It is not a real place, only a symbol for endless mathematics.", "s3_02");
  N("s3_02", "infinity", "Player", "A staircase of expressions, climbing forever...", "s3_03");
  N("s3_03", "infinity", "Ramanujan", "Each step hides a pattern. This is a nested radical: square roots inside square roots.", "s3_04");
  N("s3_04", "infinity", "Ramanujan", "Imagine the pattern repeating forever. Strangely, it settles toward one fixed number.", "s3_05");
  N("s3_05", "infinity", "Player", "How can something endless have an answer?", "s3_06", { choices: [
    { label: "Ask for a simple example", next: "s3_05a" },
    { label: "Ask what settles means", next: "s3_05b" } ] });
  N("s3_05a", "infinity", "Ramanujan", "Think of 1 + 1/2 + 1/4 + ... Each step adds less, and the total creeps toward 2.", "s3_06");
  N("s3_05b", "infinity", "Ramanujan", "It means each new layer changes the value less and less, until the change is almost nothing.", "s3_06");
  N("s3_06", "infinity", "Ramanujan", "Each step uses the idea that n squared equals 1 plus (n-1) times (n+1).", "s3_07");
  N("s3_07", "infinity", "Ramanujan", "Fill in the missing number on every stone step.", "s3_08");
  N("s3_08", "infinity", "Player", "Time to climb.", "s4_01", { puzzle: "nestedRadical", unlock: "notebook_page_03" });

  // Scene 4 - Putney Hospital, 1918
  N("s4_01", "hospital", "Ramanujan", "England, 1918. I was ill and resting in a hospital in Putney, but my mind kept working.", "s4_02");
  N("s4_02", "hospital", "Player", "Even in bed, you thought about numbers?", "s4_03");
  N("s4_03", "hospital", "Ramanujan", "Always. Numbers felt like old friends, and they never left me.", "s4_04");
  N("s4_04", "hospital", "Hardy", "I visited by taxi. I remarked that its number, 1729, seemed rather dull.", "s4_05");
  N("s4_05", "hospital", "Ramanujan", "Dull? I said it is quite interesting. Hardy later told this story, so it is a retelling, not a transcript.", "s4_06");
  N("s4_06", "hospital", "Player", "What makes 1729 so special?", "s4_07", { choices: [
    { label: "Ask Hardy to explain", next: "s4_06a" },
    { label: "Ask Ramanujan to explain", next: "s4_06b" } ] });
  N("s4_06a", "hospital", "Hardy", "It is the smallest number that is a sum of two positive cubes in two different ways.", "s4_07");
  N("s4_06b", "hospital", "Ramanujan", "Two different pairs of cubes meet at the same number. Numbers love surprises.", "s4_07");
  N("s4_07", "hospital", "Hardy", "1729 = 1 cubed + 12 cubed, and also 9 cubed + 10 cubed. Now you know why it is famous.", "s4_08");
  N("s4_08", "hospital", "Ramanujan", "Solve the taxicab puzzle. The number itself is the code.", "s4_09");
  N("s4_09", "hospital", "Player", "I think I know the number.", "s5_01", { puzzle: "taxicab", unlock: "notebook_page_04" });

  // Scene 5 - The Final Vault
  N("s5_01", "vault", "Ramanujan", "You have four codes: 139, 7, 3 and 1729. Together they open the final vault.", "s5_02");
  N("s5_02", "vault", "Player", "The door has four locks. Does the order matter?", "s5_03", { choices: [
    { label: "Follow the journey", next: "s5_02a" },
    { label: "Trust the notebook", next: "s5_02b" } ] });
  N("s5_02a", "vault", "Ramanujan", "Yes. Follow the path we walked, from the first memory to the last.", "s5_03");
  N("s5_02b", "vault", "Ramanujan", "A good idea. The notebook remembers the order of our steps.", "s5_03");
  N("s5_03", "vault", "Ramanujan", "Enter them in order: 139, 7, 3, then 1729.", "s5_04");
  N("s5_04", "vault", "Player", "Here goes.", "s5_05", { puzzle: "finalVault" });
  N("s5_05", "vault", "Ramanujan", "The vault opens. Inside is the last secret: mathematics grows when people share it.", "s5_06");
  N("s5_06", "vault", "Ramanujan", "In 1914 I published formulas for calculating pi that converge astonishingly fast.", "s5_07", { unlock: "notebook_page_05" });
  N("s5_07", "vault", "Hardy", "A single term of one series gives 3.14159273, about eight correct digits of pi.", "s5_08");
  N("s5_08", "vault", "Ramanujan", "I returned to India in 1919 and died in 1920. My ideas live on. Keep exploring.", null);

  Game.story.start = "s1_01";
  Game.story.nodes = nodes;
})();
