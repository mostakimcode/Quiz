const apiPanel = document.getElementById('api-panel');
const generatorPanel = document.getElementById('generator-panel');
const quizPanel = document.getElementById('quiz-panel');
const resultPanel = document.getElementById('result-panel');
const unlockBtn = document.getElementById('unlockBtn');
const startBtn = document.getElementById('startBtn');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const skipBtn = document.getElementById('skipBtn');
const restartBtn = document.getElementById('restartBtn');
const apiKeyInput = document.getElementById('apiKey');
const topicInput = document.getElementById('topic');
const countInput = document.getElementById('count');
const timeInput = document.getElementById('time');
const difficultyInput = document.getElementById('difficulty');
const changeApiBtn = document.getElementById('changeApiBtn');
const metaText = document.getElementById('quizMeta');
const questionCounter = document.getElementById('questionCounter');
const timerDisplay = document.getElementById('timerDisplay');
const questionText = document.getElementById('questionText');
const answersContainer = document.getElementById('answersContainer');
const scoreDisplay = document.getElementById('scoreDisplay');
const correctCount = document.getElementById('correctCount');
const totalCount = document.getElementById('totalCount');
const accuracyEl = document.getElementById('accuracy');
const resultComment = document.getElementById('resultComment');
const summaryBtn = document.getElementById('summaryBtn');
const summaryList = document.getElementById('summaryList');

let quizItems = [];
let currentIndex = 0;
let currentScore = 0;
let selectedIndex = null;
let perQuestionTime = 20;
let timerInterval = null;
let timeRemaining = 0;
let answerLocked = false;

unlockBtn.addEventListener('click', () => {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) {
    alert('Please enter your API key to unlock the quiz generator.');
    return;
  }
  showPanel(generatorPanel);
});

changeApiBtn.addEventListener('click', () => {
  showPanel(apiPanel);
  apiKeyInput.value = '';
  apiKeyInput.focus();
});

startBtn.addEventListener('click', () => {
  const topic = topicInput.value.trim() || 'General Knowledge';
  const count = Math.min(Math.max(parseInt(countInput.value, 10) || 5, 1), 20);
  perQuestionTime = Math.min(Math.max(parseInt(timeInput.value, 10) || 20, 10), 180);
  const difficulty = difficultyInput.value;

  quizItems = buildQuiz(topic, count, difficulty);
  currentIndex = 0;
  currentScore = 0;
  scoreDisplay.textContent = `0 / ${count}`;
  const difficultyLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  metaText.textContent = `${topic} • ${count} Questions • ${perQuestionTime}s each • ${difficultyLabel}`;
  showPanel(quizPanel);
  showQuestion();
});

nextBtn.addEventListener('click', () => {
  if (!answerLocked) {
    lockAnswers();
    answerLocked = true;
    quizItems[currentIndex].selectedIndex = selectedIndex;
    quizItems[currentIndex].isAnswered = true;
    evaluateAnswer();
  }
  currentIndex += 1;
  if (currentIndex >= quizItems.length) {
    showResults();
  } else {
    showQuestion();
  }
});

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    if (!answerLocked) {
      clearInterval(timerInterval);
      quizItems[currentIndex].remainingTime = timeRemaining;
      quizItems[currentIndex].selectedIndex = null;
      quizItems[currentIndex].isAnswered = false;
    }
    currentIndex -= 1;
    showQuestion();
  }
});

skipBtn.addEventListener('click', () => {
  clearInterval(timerInterval);
  quizItems[currentIndex].remainingTime = timeRemaining;
  quizItems[currentIndex].selectedIndex = null;
  quizItems[currentIndex].isAnswered = false;
  currentIndex += 1;
  if (currentIndex >= quizItems.length) {
    showResults();
  } else {
    showQuestion();
  }
});

restartBtn.addEventListener('click', () => {
  showPanel(generatorPanel);
});

function showPanel(panel) {
  apiPanel.classList.add('hidden');
  generatorPanel.classList.add('hidden');
  quizPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
  panel.classList.remove('hidden');
}

function showQuestion() {
  clearInterval(timerInterval);
  selectedIndex = null;
  answerLocked = false;
  const question = quizItems[currentIndex];
  questionCounter.textContent = `Question ${currentIndex + 1} of ${quizItems.length}`;
  questionText.textContent = question.prompt;
  scoreDisplay.textContent = `${currentScore} / ${quizItems.length}`;
  nextBtn.disabled = !question.isAnswered;
  nextBtn.textContent = currentIndex === quizItems.length - 1 ? 'Finish' : 'Next';
  updateNextBtnAppearance();
  
  // Show/hide previous button
  if (currentIndex === 0) {
    prevBtn.style.display = 'none';
    prevBtn.disabled = true;
  } else {
    prevBtn.style.display = 'inline-block';
    prevBtn.disabled = false;
  }
  
  // Restore remaining time or use initial time
  timeRemaining = question.remainingTime !== undefined ? question.remainingTime : perQuestionTime;
  timerDisplay.textContent = formatTime(timeRemaining);
  
  answersContainer.innerHTML = '';

  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-card';
    button.textContent = option;
    
    // Restore previously selected answer
    if (question.isAnswered && question.selectedIndex === index) {
      button.classList.add('selected');
      selectedIndex = index;
      answerLocked = true;
    }
    
    // Disable button if answer was already answered
    if (question.isAnswered) {
      button.disabled = true;
    }
    
    button.addEventListener('click', () => {
      if (!question.isAnswered) {
        selectAnswer(index, button);
      }
    });
    answersContainer.appendChild(button);
  });


  timerInterval = setInterval(() => {
    timeRemaining -= 1;
    timerDisplay.textContent = formatTime(timeRemaining);
    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      lockAnswers();
      if (selectedIndex === null) {
        questionText.textContent = 'Time is up! Move to the next question.';
      }
      nextBtn.disabled = false;
      updateNextBtnAppearance();
    }
  }, 1000);
}

function selectAnswer(index, button) {
  if (answerLocked) return;
  
  selectedIndex = index;
  const buttons = Array.from(answersContainer.children);
  buttons.forEach((btn) => btn.classList.remove('selected'));
  button.classList.add('selected');
  nextBtn.disabled = false;
  updateNextBtnAppearance();
  if (currentIndex > 0) {
    prevBtn.disabled = false;
  }
}

function updateNextBtnAppearance() {
  if (nextBtn.disabled) {
    nextBtn.classList.remove('btn-primary');
    nextBtn.classList.add('btn-secondary');
  } else {
    nextBtn.classList.remove('btn-secondary');
    nextBtn.classList.add('btn-primary');
  }
}

function lockAnswers() {
  const buttons = Array.from(answersContainer.children);
  buttons.forEach((btn) => (btn.disabled = true));
}

function evaluateAnswer() {
  const question = quizItems[currentIndex];
  const answerIndex = question.selectedIndex !== undefined ? question.selectedIndex : selectedIndex;
  
  if (answerIndex === null || answerIndex === undefined) {
    return;
  }
  if (answerIndex === question.correctIndex) {
    currentScore += 1;
  }
}

function showResults() {
  clearInterval(timerInterval);
  showPanel(resultPanel);
  const total = quizItems.length;
  const accuracy = total ? Math.round((currentScore / total) * 100) : 0;

  correctCount.textContent = currentScore;
  totalCount.textContent = total;
  accuracyEl.textContent = `${accuracy}%`;
  resultComment.textContent = getResultComment(accuracy);
  // Hide any previous summary when showing results
  if (summaryList) {
    summaryList.classList.add('hidden');
    summaryList.setAttribute('aria-hidden', 'true');
    summaryList.innerHTML = '';
  }
}

if (summaryBtn) {
  summaryBtn.addEventListener('click', () => {
    renderSummary();
  });
}

function renderSummary() {
  if (!summaryList) return;
  summaryList.innerHTML = '';

  const problems = quizItems
    .map((q, i) => ({ index: i + 1, prompt: q.prompt, selectedIndex: q.selectedIndex, correctIndex: q.correctIndex, options: q.options, isAnswered: q.isAnswered }))
    .filter((q) => q.selectedIndex === null || q.selectedIndex === undefined || q.selectedIndex !== q.correctIndex);

  const header = document.createElement('div');
  header.className = 'summary-header';

  const title = document.createElement('strong');
  title.textContent = `${problems.length} question(s) wrong/skipped`;
  header.appendChild(title);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-secondary summary-close';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => {
    summaryList.classList.add('hidden');
    summaryList.setAttribute('aria-hidden', 'true');
  });
  header.appendChild(closeBtn);

  summaryList.appendChild(header);

  if (problems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'summary-item';
    empty.textContent = 'No skipped or incorrect questions — great job!';
    summaryList.appendChild(empty);
  } else {
    problems.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'summary-item';

      const qEl = document.createElement('div');
      qEl.className = 'q';
      qEl.textContent = `${p.index}. ${p.prompt}`;
      item.appendChild(qEl);

      const optionsContainer = document.createElement('div');
      optionsContainer.className = 'summary-options';

      p.options.forEach((optionText, optionIndex) => {
        const optionEl = document.createElement('div');
        optionEl.className = 'summary-option';
        optionEl.textContent = optionText;

        const isCorrect = optionIndex === p.correctIndex;
        const isSelectedWrong = p.selectedIndex !== null && p.selectedIndex !== undefined && optionIndex === p.selectedIndex && p.selectedIndex !== p.correctIndex;

        if (isCorrect) {
          optionEl.classList.add('correct');
        }
        if (isSelectedWrong) {
          optionEl.classList.add('wrong');
        }

        optionsContainer.appendChild(optionEl);
      });

      item.appendChild(optionsContainer);
      summaryList.appendChild(item);
    });
  }

  summaryList.classList.remove('hidden');
  summaryList.setAttribute('aria-hidden', 'false');
  summaryList.scrollIntoView({ behavior: 'smooth' });
}

function getResultComment(scorePercent) {
  if (scorePercent === 100) {
    return 'Perfect score! You mastered every question with sharp focus.';
  }
  if (scorePercent >= 80) {
    return 'Excellent work! You are ready for the next challenge.';
  }
  if (scorePercent >= 60) {
    return 'Good job! A little more practice and you will hit the top score.';
  }
  return 'Nice effort! Review the questions and challenge yourself again.';
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function buildQuiz(topic, count, difficulty = 'medium') {
  const questionTemplates = {
    easy: [
      { prompt: `What is ${topic}?`, options: ['A fundamental concept', 'Something useless', 'Not important', 'Irrelevant'], correct: 0 },
      { prompt: `Why is ${topic} useful?`, options: ['It provides value', 'It is harmful', 'It has no purpose', 'It is confusing'], correct: 0 },
      { prompt: `When should you learn ${topic}?`, options: ['Early in your journey', 'Never', 'After advanced topics', 'Only if forced'], correct: 0 },
      { prompt: `What is the main benefit of ${topic}?`, options: ['It helps you succeed', 'It makes things harder', 'It wastes time', 'It confuses you'], correct: 0 },
      { prompt: `How can ${topic} improve your skills?`, options: ['By building strong foundations', 'By making things complicated', 'By creating problems', 'It does not help'], correct: 0 },
      { prompt: `What is the first step in learning ${topic}?`, options: ['Start with basics', 'Jump to experts level', 'Give up immediately', 'Ignore it completely'], correct: 0 },
      { prompt: `Is ${topic} worth your time?`, options: ['Absolutely yes', 'Definitely not', 'Maybe never', 'Only for others'], correct: 0 },
      { prompt: `What do successful ${topic} learners do?`, options: ['Practice consistently', 'Avoid practice', 'Work only once', 'Never try hard'], correct: 0 },
      { prompt: `How long does it take to learn ${topic}?`, options: ['It depends on effort', 'Never possible', 'In one hour', 'Overnight'], correct: 0 },
      { prompt: `Can anyone learn ${topic}?`, options: ['Yes, with dedication', 'Only geniuses', 'Never possible', 'Only for rich people'], correct: 0 },
    ],
    medium: [
      { prompt: `What is the key principle for mastering ${topic}?`, options: ['Consistent practice and feedback', 'Natural talent alone', 'Only memorization', 'Copying others work'], correct: 0 },
      { prompt: `What common mistake do beginners make in ${topic}?`, options: ['Rushing without strong foundations', 'Learning too slowly always', 'Being too careful', 'Asking too many questions'], correct: 0 },
      { prompt: `How does deliberate practice in ${topic} improve results?`, options: ['It focuses on your weak areas', 'It avoids difficult parts', 'It is completely unstructured', 'It wastes more time'], correct: 0 },
      { prompt: `Why is feedback crucial in ${topic} learning?`, options: ['It enables continuous growth', 'It is completely unnecessary', 'It is always discouraging', 'Only experts need it'], correct: 0 },
      { prompt: `How can you accelerate progress in ${topic}?`, options: ['Study smarter with clear goals', 'Work harder without planning', 'Copy successful people exactly', 'Avoid any self reflection'], correct: 0 },
      { prompt: `What mental approach works best for ${topic}?`, options: ['Growth mindset and resilience', 'Fixed mindset limits', 'No mindset is needed', 'Cynical approach helps'], correct: 0 },
      { prompt: `How do experts solve hard ${topic} problems?`, options: ['Break them into smaller parts', 'Solve them instantly always', 'Avoid them completely', 'Guess the answers'], correct: 0 },
      { prompt: `What helps you remember ${topic} knowledge?`, options: ['Active recall and spaced repetition', 'One time cramming sessions', 'Passive reading only', 'Ignoring weak areas'], correct: 0 },
      { prompt: `Why is reflection important in ${topic}?`, options: ['To identify improvement areas', 'It is a waste of time', 'Only for failures', 'Not relevant to learning'], correct: 0 },
      { prompt: `How do you develop expertise in ${topic}?`, options: ['Through deliberate practice over time', 'By copying others exactly', 'Through shortcuts always', 'Overnight success only'], correct: 0 },
    ],
    hard: [
      { prompt: `How does the Dunning-Kruger effect apply to ${topic}?`, options: ['Beginners overestimate their knowledge', 'Experts never doubt themselves', 'More experience reduces all confidence', 'Irrelevant to learning'], correct: 0 },
      { prompt: `What distinguishes novices from experts in ${topic}?`, options: ['Extensive pattern recognition from experience', 'Raw innate talent alone', 'Simply more total study time', 'Better memory capacity'], correct: 0 },
      { prompt: `How does metacognition enhance ${topic} learning?`, options: ['By reflecting on thinking processes', 'By ignoring inner thoughts', 'By enabling faster problem solving', 'Less analysis is needed'], correct: 0 },
      { prompt: `What is the value of productive struggle in ${topic}?`, options: ['It strengthens neural connections', 'It indicates poor teaching', 'Struggle should be avoided', 'No meaningful relationship'], correct: 0 },
      { prompt: `How does chunking accelerate ${topic} mastery?`, options: ['By organizing info into meaningful units', 'By randomizing information', 'By memorizing everything', 'By reducing all practice'], correct: 0 },
      { prompt: `Why does automaticity matter in ${topic}?`, options: ['It frees resources for complex tasks', 'It limits creative thinking', 'It is unnecessary for experts', 'It reduces learning ability'], correct: 0 },
      { prompt: `How do you escape the learning plateau in ${topic}?`, options: ['By varying training and new challenges', 'By keeping the same routine', 'By lowering all your goals', 'By stopping learning'], correct: 0 },
      { prompt: `What makes a strategic ${topic} plan effective?`, options: ['Targeting specific weaknesses methodically', 'No real difference from random', 'Plans waste valuable time', 'Random study is always better'], correct: 0 },
      { prompt: `How does the spacing effect improve ${topic} retention?`, options: ['Distributing practice over time', 'Cramming everything once', 'Reviewing only weak areas', 'Never revisiting material'], correct: 0 },
      { prompt: `What role does deliberate discomfort play in ${topic}?`, options: ['It promotes optimal learning and growth', 'It indicates you should quit', 'Comfort is always better', 'It has no real effect'], correct: 0 },
    ],
  };

  const templates = questionTemplates[difficulty] || questionTemplates.medium;
  const quiz = [];

  for (let i = 0; i < count; i += 1) {
    const randomIndex = Math.floor(Math.random() * templates.length);
    const template = templates[randomIndex];
    const optionsCopy = [...template.options];
    const correctAnswer = optionsCopy[template.correct];
    
    // Shuffle options
    shuffleArray(optionsCopy);
    const newCorrectIndex = optionsCopy.indexOf(correctAnswer);
    
    quiz.push({
      prompt: template.prompt,
      options: optionsCopy,
      correctIndex: newCorrectIndex,
      selectedIndex: null,
      remainingTime: undefined,
      isAnswered: false,
    });
  }
  return quiz;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
