window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};
Game.story = Game.story || {};
Game.pages = Game.pages || {};

Game.pages.notebook_page_01 = {
  title: "Ramanujan's Magic Square",
  explanation: "A magic square is a grid of numbers where every row, column and diagonal adds to the same total. That works because the numbers are arranged so each line shares the same balance of small and large values. Ramanujan's square is special because its top row spells his birth date, 22-12-18-87, and its lines total 139.",
  fact: "Ramanujan was born on 22 December 1887.",
  code: "139"
};
Game.pages.notebook_page_02 = {
  title: "Partition Numbers",
  explanation: "A partition of a number is a way to write it as a sum of positive whole numbers, ignoring order. For example, 4 can be written as 4, 3+1, 2+2, 2+1+1 or 1+1+1+1, so it has 5 partitions. The number 5 has 7. Counting partitions looks simple but hides deep patterns, and Ramanujan and Hardy studied them together.",
  fact: "Ramanujan wrote to G. H. Hardy in 1913 and travelled to Cambridge in 1914.",
  code: "7"
};
Game.pages.notebook_page_03 = {
  title: "Infinite Nested Radicals",
  explanation: "A nested radical has square roots inside other square roots. Imagine adding one more layer forever. Each new layer changes the value less than the last, so the expression settles toward a fixed number. The pattern behind our staircase gives the value 3. Our puzzle steps are finite exercises that show how the pattern works.",
  fact: "Ramanujan posed a nested radical problem in an Indian mathematics journal around 1911, and its answer is 3.",
  code: "3"
};
Game.pages.notebook_page_04 = {
  title: "The Number 1729",
  explanation: "1729 is called the Hardy-Ramanujan number. It is the smallest number that can be written as the sum of two positive cubes in two different ways: 1729 = 1³ + 12³ and 1729 = 9³ + 10³. Hardy told the story of a taxi with this number visiting Ramanujan in hospital.",
  fact: "Hardy visited Ramanujan in Putney in 1918 and mentioned the taxi's number, 1729.",
  code: "1729"
};
Game.pages.notebook_page_05 = {
  title: "Ramanujan and Pi",
  explanation: "In 1914 Ramanujan published formulas for calculating pi. They converge rapidly: each new term adds many correct digits. The first term of one series already gives 3.14159273, about eight correct decimal places. Fast series let computers find pi to huge precision with far fewer steps.",
  fact: "Ramanujan's pi formulas are still studied, and modern record calculations use ideas descended from them.",
  code: ""
};
