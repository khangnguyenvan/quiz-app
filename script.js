const state = {
  currentQuestionIndex: 0,
  score: 0,
  questions: []
};

const startScreen = document.getElementById('start-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
const questionCounter = document.getElementById('question-counter');
const questionText = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const answerButtons = document.querySelectorAll('.answer-btn');
const resultScore = document.getElementById('result-score');
const resultTotal = document.getElementById('result-total');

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
  answerButtons.forEach((btn, i) => {
    btn.textContent = q.answers[i];
    btn.disabled = false;
  });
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
  renderQuestion();
}

function handleAnswer(selectedIndex) {
  answerButtons.forEach(btn => { btn.disabled = true; });

  const q = state.questions[state.currentQuestionIndex];
  if (selectedIndex === q.correct) {
    state.score++;
  }

  state.currentQuestionIndex++;

  if (state.currentQuestionIndex < state.questions.length) {
    renderQuestion();
  } else {
    renderResult();
  }
}

document.getElementById('start-btn').addEventListener('click', startQuiz);
document.getElementById('restart-btn').addEventListener('click', startQuiz);

answersContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.answer-btn');
  if (!btn || btn.disabled) return;
  handleAnswer(parseInt(btn.dataset.index, 10));
});
