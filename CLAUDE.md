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
| `content/map.js` | What each lesson builds on. The map and the daily order come from it |
| `content/speed.js` | Speed tricks, tips, squares to know |
| `js/rating.js` | Rating, review dates, days |
| `js/session.js` | What to ask: the day, practice, the first check |
| `js/critic.js` | The report |
| `js/store.js` | localStorage, joining two records |
| `js/speed.js`, `js/sprint.js` | Speed: times and rounds; its pages and the clock. Its answers are in `fast`, apart from the log |
| `js/map.js` | Draws the map, or a list on narrow screens |
| `js/app.js`, `ui.js`, `app.css` | The other pages |
| `js/demo.js` | The invented learner behind “See an example” |
| `sw.js` | Offline copy, written by `tools/build-sw.js` |

## Check

`npm test`, then `node tools/build-sw.js` after any change to the app. How to add content: `docs/writing-questions.md`.
