const state = {
  currentQuestionIndex: 0,
  score: 0,
  questions: [],
  timeRemaining: 0,
  timerId: null,
  answersDisabled: false
};

const startScreen = document.getElementById('start-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
const questionCounter = document.getElementById('question-counter');
const questionText = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const answerButtons = document.querySelectorAll('.answer-btn');
const timerDisplay = document.getElementById('timer-display');
const resultScore = document.getElementById('result-score');
const resultTotal = document.getElementById('result-total');

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function startTimer(seconds = 15) {
  stopTimer();
  state.timeRemaining = seconds;
  state.timerId = setInterval(() => {
    state.timeRemaining--;
    renderTimer();
    if (state.timeRemaining <= 0) {
      stopTimer();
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
  screen.classList.remove('hidden');
}

function renderQuestion() {
  const q = state.questions[state.currentQuestionIndex];
  questionCounter.textContent = `Question ${state.currentQuestionIndex + 1} of ${state.questions.length}`;
  questionText.textContent = q.question;
  renderAnswers();
  renderTimer();
  showScreen(questionScreen);
}

function renderResult() {
  resultScore.textContent = `Score: ${state.score}`;
  resultTotal.textContent = `Total questions: ${state.questions.length}`;
  showScreen(resultScreen);
}

function startQuiz() {
  state.currentQuestionIndex = 0;
  state.score = 0;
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
  renderAnswers();
  stopTimer();
  const q = state.questions[state.currentQuestionIndex];
  if (selectedIndex === q.correct) {
    state.score++;
  }
  advanceQuestion();
}

document.getElementById('start-btn').addEventListener('click', startQuiz);
document.getElementById('restart-btn').addEventListener('click', startQuiz);

answersContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.answer-btn');
  if (!btn || state.answersDisabled) return;
  handleAnswer(parseInt(btn.dataset.index, 10));
});
