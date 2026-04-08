# Homework Notes — Quiz App

## Project Overview

A frontend-only quiz web app built with HTML, CSS, and vanilla JavaScript. No frameworks, no build tools, no backend. All state lives in a single object; all DOM updates go through named render functions.

**Files:** `index.html` · `style.css` · `script.js` · `data.js` · `CLAUDE.md`

---

## Steps Completed

### Step 1 — Setup (`6571461`, `88e8292`)

- Created `CLAUDE.md` with project description, file architecture, core features, coding conventions, rendering rules, event handling rules, and feature completion checklist
- Improved `CLAUDE.md`: added question data shape (exactly 4 answers, index-based correct), rendering rule (`user action → update state → render(state)`), event delegation requirement, and single-timer rule
- Created `.gitignore` and `.claudeignore` (node_modules, logs, OS files, editor folders)
- Review: verified state→render pattern, event listener attachment, timer lifecycle

---

### Step 2 — Core Quiz Flow (`4086540`)

**Implemented:**
- `index.html`: start screen, question screen (4 answer buttons), result screen
- `script.js`: single `state` object, `startQuiz()`, `renderQuestion()`, `renderResult()`, `renderStart()`, `handleAnswer()`, `showScreen()`
- `data.js`: 5 initial questions
- `style.css`: layout, hidden class, answer button styles

**Behavior verified:**
- Start → question loop → result → restart (no page reload)
- Score increments only on correct answer
- Delegated click listener on `#answers-container`

---

### Step 3 — Timer (`9177d5d`, `4b34797`)

**Implemented:**
- Added `timeRemaining` and `timerId` to state
- `startTimer()` / `stopTimer()` — always clears interval before starting a new one
- Timer auto-advances to next question at 0
- `renderTimer()` updates display each tick via `setInterval`

**Audit found (subagent):**

| Severity | Issue |
|----------|-------|
| Critical | `startTimer()` called inside `renderQuestion()` — side effect in render function |
| Critical | Timer not cleared before starting new question → multiple concurrent timers possible |
| Medium | Answer buttons not disabled immediately on click |
| Minor | Direct DOM manipulation outside render functions |

**Fixed (`4b34797`):**
- Moved `startTimer()` out of `renderQuestion()` — caller (`startQuiz`, `advanceQuestion`) is responsible
- `stopTimer()` always called before `setInterval`
- Buttons disabled immediately in `handleAnswer()`
- All DOM updates routed through render functions

---

### Step 4 — Difficulty Levels (`00701d4`)

**Implemented:**
- Radio buttons on start screen: Easy (20s), Medium (15s, default), Hard (10s)
- `DIFFICULTY_SECONDS` lookup — timer never hardcodes seconds
- `state.difficulty` persists selected difficulty
- Difficulty label displayed on question screen
- CLAUDE.md updated with difficulty rules

**Audit:** Timer respected difficulty; no multiple timers; event listeners attached once. No critical issues.

---

### Step 5 — Gamification: Progress Bar & Streak (`0bb7cf4`)

**Implemented:**
- **Progress bar:** `renderProgressBar()` — width = `((currentQuestionIndex + 1) / total) * 100%`
- **Streak bonus:** `state.streak` increments on correct, resets on wrong or timeout
  - `getMultiplier(streak)`: returns 1 / 2 / 3 based on streak before incrementing
  - Streak display via `renderStreak()`
- `resetQuizState()` resets streak, score, correctCount, currentQuestionIndex
- CLAUDE.md updated with progress bar formula and streak fields

**Audit found:**

| Severity | Issue | File | Lines (current) |
|----------|-------|------|-----------------|
| Critical | Progress bar off-by-one — showed 0% on Q1, 90% on last Q | `script.js` | 120–124 |
| Medium | Timer expiry called `advanceQuestion()` without resetting streak | `script.js` | 152–164 |
| Minor | `renderStart()` didn't reset streak/score until `startQuiz()` ran | `script.js` | 205–213 |

**Fixed:** All three resolved in the same commit.

---

### Step 6 — Leaderboard (`1dae6c8`)

**Implemented:**
- `loadLeaderboard()` / `saveToLeaderboard()` — `localStorage` persistence
- Top 10 scores sorted descending
- Player name input on result screen; "Anonymous" fallback
- `renderLeaderboard(entries)` — list rendered in `<ol>`
- "Play Again" button returns to start screen

---

### Step 7 — Improve Game (`1603891`, `3af1bd3`)

**Implemented:**
- **Difficulty in leaderboard:** each entry stores `difficulty`; filter bar (All / Easy / Medium / Hard)
- **Score multiplier by difficulty:** `DIFFICULTY_MULTIPLIERS = { easy: 0.8, medium: 1, hard: 1.5 }`
- **`BASE_POINTS = 10`** — makes fractional difficulty multipliers meaningful across all streak levels
- **Formula:** `Math.round(BASE_POINTS × streakMultiplier × difficultyMultiplier)`
- **Streak UX:** `.streak-bonus` (2x, orange) and `.streak-mega-bonus` (3x, red) CSS classes with pulse animation; `void streakDisplay.offsetWidth` forces reflow to retrigger animation each question
- **Duplicate save guard:** `state.scoreSaved` flag; `renderSaveBtn()` disables button after first click; `isDuplicate` check in `saveToLeaderboard()`
- **Defensive programming:** `loadLeaderboard()` validates all 5 fields — `name`, `score`, `accuracy`, `date`, `difficulty`; `hasValidQuestions()` guard on start
- **30-entry storage** (instead of 10) so per-difficulty filters have sufficient data; display capped at 10
- **Filter state sync:** active class managed by JS (`state.leaderboardFilter`), not hardcoded HTML
- **`leaderboardFilter` reset** to `'all'` on restart — player always sees their new score
- **Favicon fix:** inline data URI `<link rel="icon">` in `<head>` eliminates browser 404
- **`data.js` expanded** from 5 to 15 questions — enables streak 5 (3× multiplier) to be reached and sustained

**Subagent audit found before fixes:**

| Severity | Issue |
|----------|-------|
| High | No duplicate-save guard on "Save Score" button |
| High | `Math.round(1 × 0.8) = 1` — Easy multiplier identical to Medium without BASE_POINTS |
| Medium | Streak CSS classes not visually distinct; pulse animation didn't retrigger on consecutive bonus questions |
| Medium | `loadLeaderboard()` missing `difficulty` field validation |
| Medium | No guard for empty/missing `QUESTIONS` array |
| Minor | `entries.splice(10)` conflicts with per-difficulty filtering |
| Minor | Hard-coded `active` class on "All" filter button in HTML |

---

### Step 8 — Final Review & Simplify (`66bfc97`, `10bcc58`)

**Subagent audit (pre-simplify) found:**

| Severity | Issue | Resolution |
|----------|-------|------------|
| Medium | `state.leaderboardFilter` never reset → stale filter after restart | Fixed: `resetQuizState()` resets to `'all'` |
| Medium | `state.timeRemaining` pre-assigned in `startQuiz` and `advanceQuestion` before `startTimer()` overwrote it | Fixed: removed pre-assigns; `startTimer()` is sole owner |
| Minor | Verbose `scoreSaved` comment in `resetQuizState` | Fixed: trimmed to one line |
| Minor | `filterBtns` queried per-call instead of cached | Fixed: cached at module level |
| Minor | Only 5 questions — streak 5 (3× multiplier) unreachable | Fixed: expanded to 15 questions |

**Simplify (`66bfc97`):**
- Removed redundant DOM queries and intermediate variables
- Consolidated render logic; removed dead code
- Removed hard-coded active class from HTML filter button

**Post-simplify refactor (`10bcc58`) — 3 review agents (reuse, quality, efficiency):**

| Agent | Finding | Fix |
|-------|---------|-----|
| Reuse | `!Array.isArray(QUESTIONS) \|\| QUESTIONS.length === 0` duplicated in `renderStart` and `startQuiz` | Extracted `hasValidQuestions()` helper |
| Quality | Rank class assigned via 3-branch if/else (`rank-1`, `rank-2`, `rank-3`) | Simplified to `if (i < 3) li.classList.add(\`rank-${i + 1}\`)` |
| Quality | `// cached — leaderboard filter bar` comment on `filterBtns` — noise | Removed |
| Quality | Verbose multi-line `scoreSaved` comment in `resetQuizState` | Trimmed to one meaningful line |
| Efficiency | `void streakDisplay.offsetWidth` reflow on every question render | Intentional — required for CSS animation retrigger; no change |
| Efficiency | localStorage read-after-write in save flow | Acceptable at this scale; no change |

---

### Step 9 — Docs (`2f18e50`)

Updated `CLAUDE.md` to match actual implementation:

| Field | Was | Now |
|-------|-----|-----|
| Base points | `1 per correct answer` | `10 per correct answer` |
| Scoring rule | "applied to the answer that reaches the threshold" (wrong) | "applied after threshold — streak read before incrementing" |
| Difficulty multiplier | Not documented | `Easy 0.8×, Medium 1×, Hard 1.5×` + formula |
| Leaderboard description | "top scores with player name" | Mentions difficulty filtering, all 5 stored fields |
| Storage rule | "stores only the top 10 scores" | "stores up to 30; display capped at 10" |

---

## Verified Behaviors

| Behavior | Status |
|----------|--------|
| Quiz flow: start → questions → result → restart | ✓ |
| No page reload — in-place DOM updates only | ✓ |
| Timer starts correctly, resets each question, stops on answer | ✓ |
| Timer expiry auto-advances and resets streak | ✓ |
| Difficulty controls timer duration (20s / 15s / 10s) | ✓ |
| Score uses `Math.round(BASE_POINTS × streakMult × diffMult)` | ✓ |
| Streak resets on wrong answer, timeout, and restart | ✓ |
| Progress bar: `(currentIndex + 1) / total × 100%` | ✓ |
| Streak display shows multiplier tier with distinct colors | ✓ |
| Pulse animation retriggers via forced reflow | ✓ |
| Leaderboard saves entry with name, score, accuracy, date, difficulty | ✓ |
| No duplicate entries (isDuplicate guard + scoreSaved flag) | ✓ |
| Leaderboard filtered by difficulty; filter state managed by JS | ✓ |
| 30 entries stored, top 10 displayed per filter | ✓ |
| leaderboardFilter resets to 'all' on restart | ✓ |
| All DOM updates inside render functions only | ✓ |
| Single delegated listener on answers container | ✓ |
| Only one timer active at a time (stopTimer before startTimer) | ✓ |
| QUESTIONS guard — shows error and disables Start if array empty | ✓ |
| No DevTools console errors or warnings | ✓ |

---

## Reflection: Directing Claude Code

### What was easy

**Generating boilerplate and structure** — Claude produced a clean `CLAUDE.md`, `.gitignore`, `.claudeignore`, and initial `data.js` in one prompt with no iteration needed. It respected the constraint list (no frameworks, no build tools) without drift.

**Following "do not fix yet" instructions** — Every audit prompt explicitly said "list issues only, do not fix." Claude obeyed this consistently across 7 steps. This made the audit → review → targeted fix loop reliable and predictable.

**Small, constrained prompts produced clean results** — The difficulty levels step (step 4) had the most specific prompt (exact seconds, named constants, CLAUDE.md update) and came back with zero critical issues on the first audit. The more constrained the prompt, the less cleanup was needed.

**Generating questions** — Expanding from 5 to 15 questions was a single sentence. Claude produced valid entries matching the exact data shape without any correction.

---

### What was hard

**Timer lifecycle bugs were invisible until audited** — Claude placed `startTimer()` inside `renderQuestion()` (a side effect in a render function) and didn't catch it on its own. The issue only surfaced when a subagent was explicitly asked to look for render pattern violations. Catching architectural mistakes required deliberate audit prompts, not just "review the code."

**Scoring formula required iteration** — The initial streak multiplier used base points of 1, which made the 0.8× Easy multiplier round to the same result as Medium. Claude didn't flag this until a subagent audit specifically checked multiplier math. The fix (introduce `BASE_POINTS = 10`) was simple once identified, but required knowing to look for it.

**Off-by-one and reset bugs required precise issue descriptions** — When the progress bar showed 0% on question 1 and the streak didn't reset on timer expiry, vague prompts like "fix the streak bug" were not enough. Fixes only landed correctly when the prompt included the exact file, line range, and expected behavior. Claude needs a precise target — not a symptom.

**Multi-concern prompts caused scope creep** — The "improve game" step (step 6) bundled 5 improvements in one prompt, and Claude occasionally touched adjacent logic not mentioned in the list. Keeping prompts to one feature at a time (as done for timer and difficulty) produced cleaner diffs and easier review.

---

## Commit History

| Hash | Type | Description |
|------|------|-------------|
| `6571461` | chore | Setup project with CLAUDE.md |
| `88e8292` | chore | Add ignore files for git and claude |
| `4086540` | feat | Implement core quiz flow |
| `9177d5d` | feat | Add timer with auto-skip |
| `4b34797` | fix | Fix timer lifecycle and render pattern violations |
| `00701d4` | feat | Add difficulty selection and update timer |
| `0bb7cf4` | feat | Add progress bar, streak multiplier, fix restart state |
| `1dae6c8` | feat | Implement leaderboard with localStorage persistence |
| `66bfc97` | chore | Simplify entire project |
| `1603891` | fix | Prevent duplicate leaderboard entries, improve scoring & streak UX |
| `3af1bd3` | fix | Reset leaderboardFilter on restart and clean redundant timer/state code |
| `10bcc58` | refactor | Extract hasValidQuestions helper, simplify rank class logic, remove noisy comments |
| `2f18e50` | docs | Update CLAUDE.md to reflect actual scoring formula and leaderboard storage |

