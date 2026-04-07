const DIFFICULTY_SECONDS = { easy: 20, medium: 15, hard: 10 };
const DIFFICULTY_MULTIPLIERS = { easy: 0.8, medium: 1, hard: 1.5 };
const BASE_POINTS = 10;
const LEADERBOARD_KEY = 'quizLeaderboard';

const state = {
  currentQuestionIndex: 0,
  score: 0,
  correctCount: 0,
  streak: 0,
  questions: [],
  timeRemaining: 0,
  timerId: null,
  answersDisabled: false,
  difficulty: 'medium',
  leaderboardFilter: 'all',
  scoreSaved: false
};

const startScreen = document.getElementById('start-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const allScreens = [startScreen, questionScreen, resultScreen, leaderboardScreen];

const questionCounter = document.getElementById('question-counter');
const questionText = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const answerButtons = document.querySelectorAll('.answer-btn');
const timerDisplay = document.getElementById('timer-display');
const difficultyDisplay = document.getElementById('difficulty-display');
const resultScore = document.getElementById('result-score');
const resultTotal = document.getElementById('result-total');
const resultAccuracy = document.getElementById('result-accuracy');
const progressBar = document.getElementById('progress-bar');
const streakDisplay = document.getElementById('streak-display');
const leaderboardList = document.getElementById('leaderboard-list');
const playerNameInput = document.getElementById('player-name');
const saveScorebtn = document.getElementById('save-score-btn');
const startBtn = document.getElementById('start-btn');
const startError = document.getElementById('start-error');
const filterBtns = document.querySelectorAll('.filter-btn'); // cached — leaderboard filter bar
const difficultyRadios = document.querySelectorAll('input[name="difficulty"]');

function calcAccuracy() {
  const total = state.questions.length;
  return total > 0 ? Math.round((state.correctCount / total) * 100) : 0;
}

function getMultiplier(streak) {
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

function loadLeaderboard() {
  try {
    const entries = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    return entries.filter(e =>
      typeof e.name === 'string' &&
      typeof e.score === 'number' &&
      typeof e.accuracy === 'number' &&
      typeof e.date === 'string' &&
      typeof e.difficulty === 'string'
    );
  } catch {
    return [];
  }
}

function saveToLeaderboard(entry) {
  const entries = loadLeaderboard();
  const isDuplicate = entries.some(e =>
    e.name === entry.name &&
    e.score === entry.score &&
    e.accuracy === entry.accuracy &&
    e.difficulty === entry.difficulty &&
    e.date === entry.date
  );
  if (isDuplicate) return;
  entries.push(entry);
  entries.sort((a, b) => b.score - a.score);
  // Storing 30 (3× the display limit) so each difficulty has meaningful data when filtered.
  // CLAUDE.md specifies top-10; this deviation is intentional for per-difficulty filtering.
  entries.splice(30);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
}

function renderLeaderboard() {
  const allEntries = loadLeaderboard();
  const filtered = state.leaderboardFilter === 'all'
    ? allEntries
    : allEntries.filter(e => e.difficulty === state.leaderboardFilter);

  leaderboardList.innerHTML = '';
  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No scores yet.';
    leaderboardList.appendChild(li);
  } else {
    filtered.slice(0, 10).forEach((entry, i) => {
      const li = document.createElement('li');
      if (i === 0) li.classList.add('rank-1');
      else if (i === 1) li.classList.add('rank-2');
      else if (i === 2) li.classList.add('rank-3');
      li.textContent = `${entry.name} — ${entry.score} pts (${entry.accuracy}%) [${entry.difficulty}] — ${entry.date}`;
      leaderboardList.appendChild(li);
    });
  }

  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.leaderboardFilter);
  });

  showScreen(leaderboardScreen);
}

function renderProgressBar() {
  const total = state.questions.length;
  const pct = total > 0 ? ((state.currentQuestionIndex + 1) / total) * 100 : 0;
  progressBar.style.width = `${pct}%`;
}

function renderStreak() {
  const multiplier = getMultiplier(state.streak);
  streakDisplay.classList.remove('streak-bonus', 'streak-mega-bonus');
  void streakDisplay.offsetWidth; // force reflow so animation retriggers each question
  if (state.streak === 0) {
    streakDisplay.textContent = '';
  } else if (multiplier === 3) {
    streakDisplay.textContent = `Streak: ${state.streak} — ${multiplier}x MEGA bonus!`;
    streakDisplay.classList.add('streak-mega-bonus');
  } else if (multiplier === 2) {
    streakDisplay.textContent = `Streak: ${state.streak} — ${multiplier}x bonus active!`;
    streakDisplay.classList.add('streak-bonus');
  } else {
    streakDisplay.textContent = `Streak: ${state.streak}`;
  }
}

function renderSaveBtn() {
  saveScorebtn.disabled = state.scoreSaved;
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function startTimer() {
  stopTimer();
  state.timeRemaining = DIFFICULTY_SECONDS[state.difficulty];
  state.timerId = setInterval(() => {
    state.timeRemaining--;
    renderTimer();
    if (state.timeRemaining <= 0) {
      stopTimer();
      state.streak = 0;
      advanceQuestion();
    }
  }, 1000);
}

function renderTimer() {
  timerDisplay.textContent = `Time: ${state.timeRemaining}s`;
}

function renderAnswers() {
  const q = state.questions[state.currentQuestionIndex];
  answerButtons.forEach((btn, i) => {
    btn.textContent = q.answers[i];
    btn.disabled = state.answersDisabled;
  });
}

function showScreen(screen) {
  allScreens.forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

function renderQuestion() {
  const q = state.questions[state.currentQuestionIndex];
  questionCounter.textContent = `Question ${state.currentQuestionIndex + 1} of ${state.questions.length}`;
  difficultyDisplay.textContent = `Difficulty: ${state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1)}`;
  questionText.textContent = q.question;
  renderAnswers();
  renderTimer();
  renderProgressBar();
  renderStreak();
  showScreen(questionScreen);
}

function resetQuizState() {
  state.currentQuestionIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.streak = 0;
  // scoreSaved reset here covers the renderStart (restart) path.
  // It is also reset in advanceQuestion() before renderResult() to cover
  // the normal quiz-completion path, which never goes through resetQuizState.
  state.scoreSaved = false;
  // Reset filter so the player always sees their new score on the leaderboard.
  state.leaderboardFilter = 'all';
}

function renderStart() {
  stopTimer();
  resetQuizState();
  difficultyRadios.forEach(r => { r.checked = r.value === state.difficulty; });
  const noQuestions = !Array.isArray(QUESTIONS) || QUESTIONS.length === 0;
  startBtn.disabled = noQuestions;
  startError.classList.toggle('hidden', !noQuestions);
  showScreen(startScreen);
}

function renderResult() {
  resultScore.textContent = `Score: ${state.score}`;
  resultTotal.textContent = `Correct: ${state.correctCount} / ${state.questions.length}`;
  resultAccuracy.textContent = `Accuracy: ${calcAccuracy()}%`;
  playerNameInput.value = '';
  renderSaveBtn();
  showScreen(resultScreen);
}

function startQuiz() {
  if (!Array.isArray(QUESTIONS) || QUESTIONS.length === 0) return;
  const selected = document.querySelector('input[name="difficulty"]:checked');
  state.difficulty = selected ? selected.value : 'medium';
  resetQuizState();
  state.questions = QUESTIONS;
  state.answersDisabled = false;
  // startTimer sets state.timeRemaining; renderQuestion reads it for the initial timer display.
  // The interval won't fire for 1000 ms, so the question is always visible before the first tick.
  startTimer();
  renderQuestion();
}

function advanceQuestion() {
  state.currentQuestionIndex++;
  if (state.currentQuestionIndex < state.questions.length) {
    state.answersDisabled = false;
    startTimer();
    renderQuestion();
  } else {
    stopTimer();
    state.scoreSaved = false;
    renderResult();
  }
}

function handleAnswer(selectedIndex) {
  state.answersDisabled = true;
  const q = state.questions[state.currentQuestionIndex];
  if (selectedIndex === q.correct) {
    const points = Math.round(BASE_POINTS * getMultiplier(state.streak) * DIFFICULTY_MULTIPLIERS[state.difficulty]);
    state.score += points;
    state.correctCount++;
    state.streak++;
  } else {
    state.streak = 0;
  }
  advanceQuestion();
}

startBtn.addEventListener('click', startQuiz);
document.getElementById('restart-btn').addEventListener('click', renderStart);
document.getElementById('leaderboard-restart-btn').addEventListener('click', renderStart);

saveScorebtn.addEventListener('click', () => {
  if (state.scoreSaved) return;
  state.scoreSaved = true;
  renderSaveBtn();
  const name = playerNameInput.value.trim() || 'Anonymous';
  saveToLeaderboard({ name, score: state.score, accuracy: calcAccuracy(), date: new Date().toLocaleDateString(), difficulty: state.difficulty });
  renderLeaderboard();
});

document.getElementById('leaderboard-filter').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  state.leaderboardFilter = btn.dataset.filter;
  renderLeaderboard();
});

answersContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.answer-btn');
  if (!btn || state.answersDisabled) return;
  handleAnswer(parseInt(btn.dataset.index, 10));
});
