/* IT 3203 Milestone 2: one timed attempt moves through ready -> active -> graded.
   Refreshing the page begins a new practice attempt; no data leaves the browser. */
(() => {
  'use strict';
  const form = document.getElementById('quiz-form');
  const controls = document.getElementById('quiz-controls');
  const questionList = document.getElementById('question-list');
  const startButton = document.getElementById('start-quiz');
  const submitButton = document.getElementById('submit-quiz');
  const results = document.getElementById('quiz-results');
  const status = document.getElementById('quiz-status');
  const timer = document.getElementById('time-remaining');
  const progress = document.getElementById('answer-progress');
  const progressLabel = document.getElementById('progress-label');
  let phase = 'ready';
  let startedAt = null;
  let interval = null;
  let warned = false;
  let recordedAnswers = {};

  // Create semantic fieldsets and labels from the question data. User-supplied
  // answers are only inserted with textContent, never parsed as HTML.
  function renderQuestions() {
    const fragment = document.createDocumentFragment();
    QUIZ_QUESTIONS.forEach((question, index) => {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'question';
      fieldset.id = question.id;
      const legend = document.createElement('legend');
      const number = document.createElement('span');
      number.className = 'question-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const title = document.createElement('span');
      title.textContent = question.prompt;
      legend.append(number, title);
      fieldset.append(legend);
      const hint = document.createElement('p');
      hint.className = 'question-meta';
      hint.id = `${question.id}-hint`;
      hint.textContent = `${question.topic} · 1 point · ${question.type === 'text' ? 'Fill in the blank' : question.type === 'checkbox' ? 'Select all correct answers · no partial credit' : 'Choose one answer'}`;
      fieldset.append(hint);
      if (question.type === 'text') {
        const label = document.createElement('label');
        label.className = 'answer-label';
        label.htmlFor = `${question.id}-answer`;
        label.textContent = 'Your answer';
        const input = document.createElement('input');
        input.type = 'text';
        input.id = label.htmlFor;
        input.name = question.id;
        input.maxLength = 100;
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-describedby', hint.id);
        fieldset.append(label, input);
      } else {
        const options = document.createElement('div');
        options.className = 'answer-options';
        question.options.forEach(([value, labelText]) => {
          const label = document.createElement('label');
          label.className = 'answer-option';
          const input = document.createElement('input');
          input.type = question.type;
          input.name = question.id;
          input.value = value;
          input.setAttribute('aria-describedby', hint.id);
          const text = document.createElement('span');
          text.textContent = labelText;
          label.append(input, text);
          options.append(label);
        });
        fieldset.append(options);
      }
      const feedback = document.createElement('div');
      feedback.className = 'question-feedback';
      feedback.id = `${question.id}-feedback`;
      feedback.hidden = true;
      fieldset.append(feedback);
      fragment.append(fieldset);
    });
    questionList.append(fragment);
  }

  function readAnswers() {
    const data = new FormData(form);
    return Object.fromEntries(QUIZ_QUESTIONS.map(question => [question.id, data.getAll(question.id)]));
  }

  function updateProgress(answers = readAnswers()) {
    const answered = QUIZ_QUESTIONS.filter(question => answers[question.id].some(value => String(value).trim() !== '')).length;
    progress.value = answered;
    progressLabel.textContent = `${answered} of 10 answered`;
  }

  function updateTimer() {
    if (phase !== 'active') return;
    const remaining = Math.max(0, QuizCore.LIMIT_MS - (Date.now() - startedAt));
    // The timer is based on timestamps, so background-tab throttling cannot
    // extend the ten-minute deadline. Round up the remaining display seconds.
    timer.textContent = QuizCore.formatTime(Math.ceil(remaining / 1000) * 1000);
    timer.classList.toggle('time-warning', remaining <= 60000);
    if (remaining <= 60000 && !warned) {
      status.textContent = 'One minute or less remains. Your answers will be submitted automatically at 00:00.';
      warned = true;
    }
    if (remaining === 0) finishQuiz(true);
  }

  function startQuiz() {
    if (phase !== 'ready') return;
    phase = 'active';
    startedAt = Date.now();
    controls.disabled = false;
    recordedAnswers = readAnswers();
    startButton.hidden = true;
    submitButton.disabled = false;
    status.textContent = 'Quiz in progress. Answer all ten questions, then submit.';
    interval = window.setInterval(updateTimer, 250);
    updateTimer();
    document.getElementById('q1-answer').focus();
  }

  function readableAnswer(question, values) {
    if (!values.length || !values.some(value => String(value).trim())) return 'No answer';
    if (question.type === 'text') return values[0];
    return values.map(value => question.options.find(option => option[0] === value)?.[1] || value).join(', ');
  }

  function addFeedbackLine(parent, label, value) {
    const line = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `${label}: `;
    line.append(strong, document.createTextNode(value));
    parent.append(line);
  }

  function finishQuiz(forcedByTimer = false) {
    if (phase !== 'active') return; // Prevent double submission and duplicate results.
    const now = Date.now();
    const timedOut = forcedByTimer || now - startedAt >= QuizCore.LIMIT_MS;
    // Read before disabling: disabled form controls are omitted from FormData.
    const answers = timedOut ? recordedAnswers : readAnswers();
    if (timedOut) {
      // Restore the last inputs accepted before the deadline. A late input
      // event after a suspended tab wakes up cannot add an answer at 10:01.
      QUIZ_QUESTIONS.forEach(question => {
        const values = answers[question.id] || [];
        form.querySelectorAll(`[name="${question.id}"]`).forEach(input => {
          if (question.type === 'text') input.value = values[0] || '';
          else input.checked = values.includes(input.value);
        });
      });
    }
    updateProgress(answers);
    const result = QuizCore.gradeAttempt(QUIZ_QUESTIONS, answers);
    phase = 'graded';
    window.clearInterval(interval);
    interval = null;
    controls.disabled = true;
    submitButton.disabled = true;
    const duration = timedOut ? QuizCore.LIMIT_MS : QuizCore.elapsedMs(startedAt, now);
    timer.textContent = QuizCore.formatTime(QuizCore.LIMIT_MS - duration);
    timer.classList.toggle('time-warning', timedOut);

    results.hidden = false;
    results.classList.toggle('result-pass', result.passed);
    results.classList.toggle('result-fail', !result.passed);
    document.getElementById('result-outcome').textContent = result.passed ? 'PASS' : 'FAIL';
    document.getElementById('result-score').textContent = `${result.score} / ${result.total}`;
    document.getElementById('result-percent').textContent = `${result.percent}%`;
    document.getElementById('time-spent').textContent = QuizCore.formatTime(duration);
    document.getElementById('result-message').textContent = timedOut
      ? 'Time expired. Your current answers were submitted automatically. Unanswered questions receive zero points.'
      : 'Your attempt is complete. Review your answers below, or retake the quiz.';
    document.getElementById('quiz-state-label').textContent = timedOut ? 'Time expired' : 'Attempt complete';

    result.items.forEach((item, index) => {
      const question = QUIZ_QUESTIONS[index];
      const card = document.getElementById(item.id);
      card.classList.add(item.correct ? 'is-correct' : 'is-incorrect');
      const feedback = document.getElementById(`${item.id}-feedback`);
      feedback.replaceChildren();
      const verdict = document.createElement('p');
      verdict.className = 'feedback-verdict';
      verdict.textContent = `${item.correct ? 'Correct' : 'Incorrect'} · ${item.correct ? 1 : 0} / 1 point`;
      feedback.append(verdict);
      addFeedbackLine(feedback, 'Your answer', readableAnswer(question, answers[item.id]));
      addFeedbackLine(feedback, 'Correct answer', question.answer);
      const explanation = document.createElement('p');
      explanation.textContent = question.explanation;
      const lesson = document.createElement('a');
      lesson.href = question.lesson;
      lesson.textContent = question.lessonLabel;
      feedback.append(explanation, lesson);
      feedback.hidden = false;
    });
    // Avoid a second live announcement when the focused summary reads the result.
    status.textContent = 'Attempt complete. Use Retake quiz to start again.';
    results.focus();
    results.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  function resetQuiz() {
    window.clearInterval(interval);
    interval = null;
    form.reset();
    phase = 'ready';
    startedAt = null;
    warned = false;
    recordedAnswers = {};
    controls.disabled = true;
    submitButton.disabled = true;
    results.hidden = true;
    results.classList.remove('result-pass', 'result-fail');
    ['result-outcome', 'result-score', 'result-percent', 'time-spent', 'result-message'].forEach(id => {
      document.getElementById(id).textContent = '';
    });
    questionList.querySelectorAll('.question').forEach(card => card.classList.remove('is-correct', 'is-incorrect'));
    questionList.querySelectorAll('.question-feedback').forEach(feedback => {
      feedback.hidden = true;
      feedback.replaceChildren();
    });
    timer.textContent = '10:00';
    timer.classList.remove('time-warning');
    document.getElementById('quiz-state-label').textContent = 'Ready when you are';
    progress.value = 0;
    progressLabel.textContent = '0 of 10 answered';
    status.textContent = 'Quiz reset. All answers and results have been cleared. Select Start quiz for a fresh ten minutes.';
    startButton.hidden = false;
    startButton.focus();
  }

  renderQuestions();
  startButton.disabled = false;
  startButton.addEventListener('click', () => {
    document.getElementById('quiz-state-label').textContent = 'In progress';
    startQuiz();
  });
  form.addEventListener('input', () => {
    if (phase !== 'active') return;
    if (Date.now() - startedAt >= QuizCore.LIMIT_MS) {
      finishQuiz(true);
      return;
    }
    recordedAnswers = readAnswers();
    updateTimer();
    if (phase === 'active') updateProgress(recordedAnswers);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    finishQuiz();
  });
  document.querySelectorAll('[data-reset-quiz]').forEach(button => button.addEventListener('click', resetQuiz));
  document.addEventListener('visibilitychange', updateTimer);
  window.addEventListener('focus', updateTimer);
})();
