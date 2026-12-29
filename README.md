# Longhand

Mathematics by hand, every day. A warm-up, one short lesson, questions on what you have learned, and an honest report on what is getting better.

### Open it: **[divine-benevolence.github.io/longhand](https://divine-benevolence.github.io/longhand/)**

![The first page of Longhand: a sum on squared paper, and the list of subjects](icons/cover.png)

It is for people who once knew their mathematics and let a calculator, a search engine or a chatbot take over. It starts with multiplying in your head and ends with the mathematics behind AI.

## What it does

- **Learn.** 45 lessons in eight subjects: mental arithmetic, algebra, calculus, linear algebra, many variables, probability, statistics and the mathematics of AI. Each has one idea, a rule, a worked example that opens line by line, a shortcut and a trap. A map shows how they build on each other, from the basics to the depth, and the daily order follows it. Many link to the chapter of the [Mathematics guide](https://divine-benevolence.github.io/math/) that goes deeper.
- **Practise.** 161 kinds of multiple choice question, each with new numbers every time. Some you should know at sight. For the others you take paper, and the choices stay hidden until you have an answer.
- **Get faster.** 21 tricks for arithmetic in your head, each with its reason, eight speeding tips, and rounds of one, two or five minutes against the clock. Here you type the answer, and only what is right at the first try counts. Your time for each trick is compared with an aim.
- **See your progress.** A rating for each subject, what is improving and what is slipping, and the mistakes that repeat, by name: “Forgot the inner derivative: 4 times in four weeks.”

It works without internet, needs no account and sends nothing anywhere. The record of your answers stays in the browser. It can be saved as a file and joined with the record of another device.

## How the rating works

It works as in chess, with questions as opponents.

- You start at 1000 in each subject. Questions are rated from 800 to 1400. The harder the question, the more a right answer gains and the less a wrong one costs.
- One in four guesses is right, and the formula allows for that. “I don’t know” costs exactly what a blind guess costs on average, so there is no reason to guess.
- On quick questions, a slow right answer gains less. A right answer never costs anything.
- The levels are Rusty, Warming up (from 920), Steady (1080), Fluent (1250) and Sharp (1450).
- A rating wanders by chance. The report speaks of a change only when it is larger than two standard deviations of that chance movement, which was measured on simulated learners.

A topic comes back after 1, 3, 7, 16, 35 and 80 days as long as it goes well, and the next day when it does not.

The difficulty of each question and the aim for each speed trick are estimates by the author, not yet measured on real learners. Speed has its own numbers and does not change the ratings.

## How the answers are checked

Each question is made by a small program, and so is its answer. `tests/truth.js` finds every calculated answer a second time in a different way: it counts all cases, simulates the steps, or integrates and differentiates numerically. The tests compare both, and also read the formula on the screen back as a number. They make sure that no wrong choice is accidentally right. For the speed tricks, every line of the working is checked too. Twelve of the 161 kinds have written answers, and those are checked for form only.

```bash
npm test                 # 300 questions of each kind
SEEDS=1500 npm test      # more of them
npm start                # http://localhost:8000
node tools/build-sw.js   # after any change: the offline copy
```

There is nothing to install: no framework, no bundler, no dependencies. [KaTeX](https://katex.org) and the typeface [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) are in the repository. To add lessons or questions, see [docs/writing-questions.md](docs/writing-questions.md).

## Licence

[MIT](LICENSE). KaTeX is under the MIT licence, Alegreya Sans under the [Open Font License](fonts/OFL.txt).
