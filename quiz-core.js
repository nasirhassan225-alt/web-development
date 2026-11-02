/* Pure grading and timing functions are separate from the DOM, so the rules
   can be verified without changing the live quiz or adding test-only controls. */
const QuizCore = (() => {
  const LIMIT_MS = 10 * 60 * 1000;
  const PASS_MARK = 7;

  function normalizeAnswer(value) {
    return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function gradeQuestion(question, values) {
    if (question.type === 'text') {
      return question.accepted.includes(normalizeAnswer(values[0]));
    }
    // Set comparison rejects missing choices and extra incorrect choices.
    const selected = [...new Set(values)].sort();
    const correct = [...question.correct].sort();
    return selected.length === correct.length && selected.every((value, index) => value === correct[index]);
  }

  function gradeAttempt(questions, answers) {
    const items = questions.map(question => ({
      id: question.id,
      correct: gradeQuestion(question, answers[question.id] || [])
    }));
    const score = items.filter(item => item.correct).length;
    return { items, score, total: questions.length, percent: Math.round(score / questions.length * 100), passed: score >= PASS_MARK };
  }

  function elapsedMs(start, now) {
    return Math.max(0, Math.min(LIMIT_MS, now - start));
  }

  function formatTime(milliseconds) {
    const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  return { LIMIT_MS, PASS_MARK, normalizeAnswer, gradeQuestion, gradeAttempt, elapsedMs, formatTime };
})();
