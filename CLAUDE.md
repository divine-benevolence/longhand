# CLAUDE.md: Longhand

Instructions for any assistant (or person) editing this repository.

## Rules

1. **No wrong answer keys.** Every calculated question has a second, independent way to its answer in `tests/truth.js`. Written questions (`pool`) have no such check: read them twice.
2. **Every wrong choice is a real mistake** and carries its name from `content/mistakes.js`. The report depends on it.
3. **The report is fair.** It says nothing without evidence and gives the numbers behind each remark. A change is only called a change beyond the noise measured in `js/critic.js`.
4. **The log is the only record.** Ratings, reviews and the report are worked out from it (`replay` in `js/rating.js`). Never rename the id of a question, and never store what can be worked out.
5. **The appearance selector is a paint-palette icon, icon only.** The theme key in localStorage is shared with the home page.
6. **Plain words.** No hype, no emoji, no small capital labels over headings.
7. **No dependencies and no build step.** Nothing leaves the device.

## Layout

| Path | What it holds |
|---|---|
| `content/` | Lessons and questions, one file for each subject; `kit.js` helpers; `index.js` turns an id and a seed into a question |
| `js/rating.js` | Rating, review dates, days |
| `js/session.js` | What to ask: the day, practice, the first check |
| `js/critic.js` | The report |
| `js/store.js` | localStorage, joining two records |
| `js/app.js`, `ui.js`, `app.css` | The pages |
| `js/demo.js` | The invented learner behind “See an example” |
| `sw.js` | Offline copy, written by `tools/build-sw.js` |

## Check

`npm test`, then `node tools/build-sw.js` after any change to the app. How to add content: `docs/writing-questions.md`.
