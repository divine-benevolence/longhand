# Writing lessons and questions

Each subject is one file in `content/`. A subject is a list of lessons, and each lesson has its questions with it.

## A lesson

```js
{
  id: 'percent', tier: 1, title: 'Percentages without a calculator',
  idea: m`One idea, in two short paragraphs.`,
  rule: m`a \qquad b`,                     // formulas, split at \qquad
  ex: { q: 'A question.', lines: [[m`a formula`, 'why this line'], ...] },
  trick: 'A quicker way.', trap: 'What goes wrong most often.',
  see: 24,                                 // chapter of the Mathematics guide, if there is one
  gens: [ ... ],
}
```

`tier` is the round in which it is taught: 1 first, 3 last. Formulas stand between dollar signs. `m` is `String.raw`, so `\frac` needs one backslash.

Add the lesson to `content/map.js` too, with a short name and the lessons that have to come first. Name only the direct ones. The map and the order of the daily lessons are worked out from there, and the tests say what is missing or superfluous.

## A question

```js
quick('pct-of', 850, 10, r => {            // id, difficulty, seconds to aim for
  const p = r.pick([5, 15, 20]), y = 20 * r.int(3, 24), a = tidy(p * y / 100);
  return {
    q: `What is ${p}% of ${y}?`,
    a,                                      // a number, or text with formulas
    p: { p, y },                            // the numbers, for the check
    wrong: [[y - a, 'complement'], [a * 10, 'place'], ...],
    why: [`10% of ${y} is ${y / 10}.`, ...],
  };
})
```

- `quick` is for questions you should know at sight, `long` for those that need paper.
- Every wrong answer has to come from a real mistake. The word after it is the name of the mistake in `content/mistakes.js`, and the report is built from it. Give four or five: some may fall together with the answer or with each other, and those are left out.
- The order of `wrong` matters. The first three that are different are used.
- An answer in text also needs `val`, its value, if it has one.
- `f` turns a number into what is shown, with a unit for example.
- `r` is the only source of chance. A question is stored as its id and a seed, and has to come out the same again.
- `pool([...])` is for written questions without numbers.

Then add a line for the id to `tests/truth.js`. It has to reach the answer in **another way**, not repeat the formula. Run `npm test`.

Do not change the id of a question: the records of learners refer to it. If you delete one, its answers no longer count.

## A speed trick

The tricks and tips are in `content/speed.js`. `pick(r)` draws the numbers, `ask(...numbers)` gives the question, the answer and the lines of working. Answers are whole numbers, because they are typed. Every line of working has to be a true equation: the tests work out both sides. As with questions, never change an id.

## Difficulty

| Rating | Meaning |
|---|---|
| 800 to 900 | School, at sight |
| 950 to 1050 | One step, with a known rule |
| 1100 to 1200 | Two or three steps, or an idea that many get wrong |
| 1250 to 1400 | Paper, several steps, university |
