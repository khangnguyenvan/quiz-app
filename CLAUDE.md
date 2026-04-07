# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A frontend-only quiz web app built with HTML, CSS, and vanilla JavaScript. No build tools, no frameworks, no server.

## Architecture

| File | Purpose |
|------|---------|
| `index.html` | App shell with all screen sections (start, question, result, leaderboard) |
| `style.css` | All styling; use CSS classes to show/hide screens |
| `script.js` | App logic: quiz flow, timer, scoring, screen transitions, leaderboard |
| `data.js` | Question bank as an exported array; loaded before `script.js` in HTML |

Screens are toggled by adding/removing a CSS class (e.g. `hidden`) — never by reloading the page.

## Features

- **Quiz flow:** Start screen → question loop → result screen → start screen (restart)
- **Difficulty:** Selected on the start screen; controls timer duration per question
  - Easy: 20s, Medium: 15s (default), Hard: 10s
  - Stored in `state.difficulty`; timer derives from `DIFFICULTY_SECONDS[state.difficulty]`
- **Timer:** Countdown per question; auto-advances on expiry; duration set by difficulty
- **Scoring:** Points awarded per correct answer with streak multiplier; tracked in `state.score`
  - Base points: 10 per correct answer
  - Streak multiplier: 2x after 3 consecutive correct, 3x after 5 consecutive correct; applied to the answer *after* the threshold is reached (streak is read before incrementing)
  - Difficulty multiplier also applied: Easy 0.8x, Medium 1x, Hard 1.5x
  - Formula: `Math.round(BASE_POINTS × streakMultiplier × difficultyMultiplier)`
- **Progress bar:** Horizontal bar above the question counter; width = `((currentQuestionIndex + 1) / total) * 100%`; updated by `renderProgressBar()` on each question render
- **Streak bonus:** Tracked in `state.streak` (resets to 0 on wrong answer, timer timeout, or restart)
  - `getMultiplier(streak)` returns 1/2/3 based on current streak before incrementing
  - Streak display shows current count and active multiplier; rendered by `renderStreak()`
- **Result screen:** Shows final score, correct count / total, and accuracy %; option to restart
- **Leaderboard:** Persisted via `localStorage`; displays top 10 scores per filter with player name, score, accuracy, difficulty, and date; supports filtering by difficulty (All / Easy / Medium / Hard)

## Commands

```bash
open index.html        # open directly in browser
npx serve .            # serve at http://localhost:3000
```

## Question Data Shape

Each entry in `data.js` must follow this shape:

```js
{
  question: 'string',
  answers: ['string', 'string', 'string', 'string'],  // exactly 4
  correct: 0  // index into answers[]
}
```

## Coding Conventions

- Use `===` for all equality checks; never `var`
- One function per responsibility — keep functions small and named clearly
- State lives in one plain object (e.g. `const state = {}`); mutate it explicitly, never implicitly via closures
  - New fields: `streak` (consecutive correct answers), `correctCount` (raw correct count for accuracy)
- Always `clearInterval` before starting a new timer — only one timer active at a time
- Timer duration is always derived from `DIFFICULTY_SECONDS[state.difficulty]`; never hardcode seconds
- Leaderboard stores up to 30 entries in `localStorage`, sorted descending — ensures each difficulty has sufficient data when filtered; display is capped at 10

## Rendering Rules

Mutate state first, then call a render function — never update the DOM directly outside a render function.

```
user action → update state → render(state)
```

Each screen has exactly one render function responsible for all its DOM updates.

## Event Handling Rules

- Attach answer button listeners once (on page load), not on every question render
- Disable answer buttons immediately on click; re-enable only when the next question renders
- Use a single delegated listener on the answers container rather than one per button

## NEVER

- Do not reload the page or navigate between questions — use in-place DOM updates
- Do not block the UI during the timer (no synchronous loops or `alert()`)
- Do not hardcode UI updates in multiple places — centralise per-screen render logic

## Feature Completion Rules

A feature is complete only when all of the following pass:

1. Clicking Start shows the first question with exactly 4 answer options
2. Selecting an answer immediately advances to the next question
3. Timer starts from the correct value and resets on each new question
4. Timer reaching 0 automatically advances to the next question
5. Score increments only when the correct answer is selected
6. Result screen shows the correct total score and accuracy percentage
7. Leaderboard saves the entry and displays the top 10 scores in descending order
8. No errors or warnings in browser DevTools console
