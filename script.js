const DIFFICULTY_SECONDS = { easy: 20, medium: 15, hard: 10 };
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
  difficulty: 'medium'
};

const startScreen = document.getElementById('start-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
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
const leaderboardScreen = document.getElementById('leaderboard-screen');
const leaderboardList = document.getElementById('leaderboard-list');

function getMultiplier(streak) {
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

function loadLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
  } catch {
    return [];
  }
}

function saveToLeaderboard(entry) {
  const entries = loadLeaderboard();
  entries.push(entry);
  entries.sort((a, b) => b.score - a.score);
  entries.splice(10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
}

function renderLeaderboard() {
  const entries = loadLeaderboard();
  leaderboardList.innerHTML = '';
  if (entries.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No scores yet.';
    leaderboardList.appendChild(li);
  } else {
    entries.forEach((entry) => {
      const li = document.createElement('li');
      li.textContent = `${entry.name} — ${entry.score} pts (${entry.accuracy}% accuracy) — ${entry.date}`;
      leaderboardList.appendChild(li);
    });
  }
  showScreen(leaderboardScreen);
}

function renderProgressBar() {
  const total = state.questions.length;
  const pct = total > 0 ? ((state.currentQuestionIndex + 1) / total) * 100 : 0;
  progressBar.style.width = `${pct}%`;
}

function renderStreak() {
  const multiplier = getMultiplier(state.streak);
  if (state.streak === 0) {
    streakDisplay.textContent = '';
  } else if (multiplier > 1) {
    streakDisplay.textContent = `Streak: ${state.streak} — ${multiplier}x bonus active!`;
  } else {
    streakDisplay.textContent = `Streak: ${state.streak}`;
  }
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
  startScreen.classList.add('hidden');
  questionScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  leaderboardScreen.classList.add('hidden');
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

function renderStart() {
  stopTimer();
  state.currentQuestionIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.streak = 0;
  document.querySelectorAll('input[name="difficulty"]').forEach(r => {
    r.checked = r.value === state.difficulty;
  });
  showScreen(startScreen);
}

function renderResult() {
  const total = state.questions.length;
  const accuracy = total > 0 ? Math.round((state.correctCount / total) * 100) : 0;
  resultScore.textContent = `Score: ${state.score}`;
  resultTotal.textContent = `Correct: ${state.correctCount} / ${total}`;
  resultAccuracy.textContent = `Accuracy: ${accuracy}%`;
  document.getElementById('player-name').value = '';
  showScreen(resultScreen);
}

function startQuiz() {
  const selected = document.querySelector('input[name="difficulty"]:checked');
  state.difficulty = selected ? selected.value : 'medium';
  state.currentQuestionIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.streak = 0;
  state.questions = QUESTIONS;
  state.answersDisabled = false;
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
    renderResult();
  }
}

function handleAnswer(selectedIndex) {
  state.answersDisabled = true;
  const q = state.questions[state.currentQuestionIndex];
  if (selectedIndex === q.correct) {
    state.score += getMultiplier(state.streak);
    state.correctCount++;
    state.streak++;
  } else {
    state.streak = 0;
  }
  advanceQuestion();
}

document.getElementById('start-btn').addEventListener('click', startQuiz);
document.getElementById('restart-btn').addEventListener('click', renderStart);
document.getElementById('leaderboard-restart-btn').addEventListener('click', renderStart);

document.getElementById('save-score-btn').addEventListener('click', () => {
  const name = document.getElementById('player-name').value.trim() || 'Anonymous';
  const total = state.questions.length;
  const accuracy = total > 0 ? Math.round((state.correctCount / total) * 100) : 0;
  saveToLeaderboard({ name, score: state.score, accuracy, date: new Date().toLocaleDateString() });
  renderLeaderboard();
});

answersContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.answer-btn');
  if (!btn || state.answersDisabled) return;
  handleAnswer(parseInt(btn.dataset.index, 10));
});
