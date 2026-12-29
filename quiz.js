const QUIZ_BANK = {
  "Web Dev": [
    { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyper Tool Markup Language", "Home Text Markup Language"], answer: 0 },
    { question: "Which CSS layout is best for two-dimensional rows and columns?", options: ["Flexbox", "CSS Grid", "Float", "Inline"], answer: 1 },
    { question: "Which method selects the first matching element in JavaScript?", options: ["getElements()", "querySelector()", "findTag()", "selectAll()"], answer: 1 },
    { question: "Which browser API stores key-value pairs persistently?", options: ["localStorage", "console.log", "setTimeout", "Math.random"], answer: 0 }
  ],
  "Data Science": [
    { question: "Which Python library is mainly used for DataFrames and CSV files?", options: ["Pandas", "Turtle", "Flask", "Pygame"], answer: 0 },
    { question: "Which library is designed for fast numerical arrays in Python?", options: ["NumPy", "Tkinter", "SQLite", "JSON"], answer: 0 },
    { question: "What does df.head() display in Pandas?", options: ["The last 5 rows", "The first 5 rows", "Only column types", "Missing values"], answer: 1 },
    { question: "Which library is commonly used to draw bar and line charts?", options: ["Matplotlib", "Regex", "Random", "OS"], answer: 0 }
  ],
  "AI & ML": [
    { question: "Which type of ML uses labeled training data?", options: ["Supervised Learning", "Unsupervised Learning", "Random Guessing", "Manual Coding"], answer: 0 },
    { question: "Which algorithm is used for clustering unlabeled data?", options: ["K-Means", "Linear Regression", "Logistic Regression", "Bubble Sort"], answer: 0 },
    { question: "What is overfitting in Machine Learning?", options: ["Model performs great on training data but poorly on new data", "Model trains too slowly", "Dataset has zero columns", "Model has no weights"], answer: 0 },
    { question: "Which dataset split checks how well a model generalizes?", options: ["Test Set", "Header Row", "Log File", "Font File"], answer: 0 }
  ],
  "Design": [
    { question: "What is a wireframe in UI/UX design?", options: ["A low-fidelity layout blueprint", "The final database schema", "A server script", "A video render"], answer: 0 },
    { question: "Why is color contrast important in UI design?", options: ["Improves readability and accessibility", "Slows down rendering", "Hides buttons", "Increases file size"], answer: 0 },
    { question: "What helps guide a user's eye to the most important element first?", options: ["Visual hierarchy", "Random colors", "Tiny text", "Hidden menus"], answer: 0 },
    { question: "When should usability testing happen?", options: ["With real users before final launch", "Never", "Only after deleting the design", "Only on backend servers"], answer: 0 }
  ],
  "Programming": [
    { question: "Which C++ container dynamically resizes like an array?", options: ["std::vector", "int", "char", "switch"], answer: 0 },
    { question: "What must every recursive function have to stop?", options: ["Base case", "Infinite loop", "Global variable", "CSS file"], answer: 0 },
    { question: "What is the time complexity of binary search on a sorted array?", options: ["O(log n)", "O(n^2)", "O(n!)", "O(n^3)"], answer: 0 },
    { question: "Which keyword is used to include input/output streams in C++?", options: ["#include <iostream>", "import io", "using html", "require('io')"], answer: 0 }
  ]
};

let currentSubject = "Web Dev", questions = QUIZ_BANK["Web Dev"], currentQuestion = 0, selectedAnswers = [], timeLeft = 60, timer, quizFinished = false, startEpoch = 0;

// Pre-select subject from URL if linked from a course
const urlSubject = new URLSearchParams(window.location.search).get("subject");
if (urlSubject && QUIZ_BANK[urlSubject]) {
  document.getElementById("subjectSelect").value = urlSubject;
}

function recordRealQuizSeconds(sec) {
  if (sec <= 0) return;
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayKey = dayNames[new Date().getDay()];
  const weekly = JSON.parse(localStorage.getItem("se_weekly_seconds") || "{}");
  weekly[todayKey] = Number(weekly[todayKey] || 0) + sec;
  localStorage.setItem("se_weekly_seconds", JSON.stringify(weekly));
}

function startQuiz() {
  currentSubject = document.getElementById("subjectSelect").value;
  questions = QUIZ_BANK[currentSubject] || QUIZ_BANK["Web Dev"];
  currentQuestion = 0; selectedAnswers = []; timeLeft = 60; quizFinished = false; startEpoch = Date.now();
  clearInterval(timer);
  document.getElementById("startPage").classList.add("hide");
  document.getElementById("resultPage").classList.add("hide");
  document.getElementById("quizPage").classList.remove("hide");
  showQuestion();
  document.getElementById("timer").innerText = "Time: 60 sec";
  timer = setInterval(function () {
    timeLeft--;
    document.getElementById("timer").innerText = "Time: " + timeLeft + " sec";
    if (timeLeft <= 0) submitQuiz();
  }, 1000);
}

function showQuestion() {
  let q = questions[currentQuestion];
  document.getElementById("questionNumber").innerText = `${currentSubject} — Question ${currentQuestion + 1} of ${questions.length}`;
  document.getElementById("questionText").innerText = q.question;
  document.getElementById("progressBar").style.width = ((currentQuestion + 1) / questions.length) * 100 + "%";
  let optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";
  q.options.forEach((opt, i) => {
    let label = document.createElement("label");
    label.className = "option";
    let radio = document.createElement("input");
    radio.type = "radio"; radio.name = "answer"; radio.value = i;
    if (selectedAnswers[currentQuestion] === i) radio.checked = true;
    label.appendChild(radio);
    label.appendChild(document.createTextNode(" " + opt));
    optionsDiv.appendChild(label);
  });
  document.getElementById("previousButton").disabled = currentQuestion === 0;
}

function saveAnswer() {
  let sel = document.querySelector('input[name="answer"]:checked');
  if (sel !== null) selectedAnswers[currentQuestion] = Number(sel.value);
}
function nextQuestion() { if (!quizFinished) { saveAnswer(); if (currentQuestion < questions.length - 1) { currentQuestion++; showQuestion(); } } }
function previousQuestion() { if (!quizFinished) { saveAnswer(); if (currentQuestion > 0) { currentQuestion--; showQuestion(); } } }

function submitQuiz() {
  if (quizFinished) return;
  saveAnswer(); quizFinished = true; clearInterval(timer);
  const elapsedSec = Math.max(1, Math.round((Date.now() - startEpoch) / 1000));
  recordRealQuizSeconds(elapsedSec);

  let score = 0, correctCount = 0, wrongCount = 0, reviewDiv = document.getElementById("answerReview");
  reviewDiv.innerHTML = "";
  questions.forEach((q, i) => {
    let ua = selectedAnswers[i], ca = q.answer;
    let div = document.createElement("div"); div.className = "review-item";
    div.innerHTML = `<p><strong>Q${i+1}:</strong> ${q.question}</p><p>Your Answer: ${ua === undefined ? "Not Answered" : q.options[ua]}</p><p>Correct Answer: ${q.options[ca]}</p><p class="${ua === ca ? "correct" : "wrong"}">${ua === ca ? "Correct" : "Incorrect"}</p>`;
    if (ua === ca) { score++; correctCount++; } else wrongCount++;
    reviewDiv.appendChild(div);
  });

  let pct = Math.round((score / questions.length) * 100);
  let history = JSON.parse(localStorage.getItem("quizHistory") || "[]");
  history.push({ name: `${currentSubject} Quiz`, date: new Date().toLocaleDateString("en-GB"), score: pct, status: pct >= 70 ? "Passed" : "Failed" });
  localStorage.setItem("quizHistory", JSON.stringify(history));

  document.getElementById("quizPage").classList.add("hide");
  document.getElementById("resultPage").classList.remove("hide");
  document.getElementById("scoreText").innerText = `${score} / ${questions.length}`;
  document.getElementById("percentageText").innerText = `Your Score: ${pct}%`;
  document.getElementById("correctText").innerText = `Correct Answers: ${correctCount}`;
  document.getElementById("wrongText").innerText = `Incorrect Answers: ${wrongCount}`;
}

function restartQuiz() {
  clearInterval(timer);
  document.getElementById("resultPage").classList.add("hide");
  document.getElementById("quizPage").classList.add("hide");
  document.getElementById("startPage").classList.remove("hide");
}


// Mobile menu toggle
document.addEventListener("DOMContentLoaded", function () {
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", function () {
      const open = navMenu.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(open));
    });
  }
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
