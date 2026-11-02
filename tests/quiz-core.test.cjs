/* Run with: node --test tests/quiz-core.test.cjs
   Built-in Node tools are sufficient; there are no package dependencies. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'quiz-data.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'quiz-core.js'), 'utf8'), context);
const { questions, core } = vm.runInContext('({ questions: QUIZ_QUESTIONS, core: QuizCore })', context);
const answerKey = Object.fromEntries(questions.map(question => [question.id, question.type === 'text' ? [question.accepted[0]] : [...question.correct]]));

test('the ten-question bank meets the required control mix', () => {
  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map(question => question.id)).size, 10);
  assert.equal(questions.filter(question => question.type === 'text').length, 2);
  assert.equal(questions.filter(question => question.type === 'radio').length, 7);
  assert.equal(questions.filter(question => question.type === 'checkbox').length, 1);
  for (const question of questions.filter(question => question.type === 'radio')) assert.equal(question.correct.length, 1);
});

test('all ten documented answers earn a perfect passing score', () => {
  const result = core.gradeAttempt(questions, answerKey);
  assert.equal(result.score, 10);
  assert.equal(result.percent, 100);
  assert.equal(result.passed, true);
  assert.equal(result.items.filter(item => item.correct).length, 10);
});

test('case and repeated spaces do not invalidate a correct fill-in answer', () => {
  assert.equal(core.gradeQuestion(questions[0], ['  HYPERTEXT   Transfer Protocol  ']), true);
  assert.equal(core.gradeQuestion(questions[1], [' 404 ']), true);
});

test('text answers require the complete answer rather than a substring', () => {
  assert.equal(core.gradeQuestion(questions[0], ['HTTP']), false);
  assert.equal(core.gradeQuestion(questions[1], ['4040']), false);
  assert.equal(core.gradeQuestion(questions[0], ['<img src=x onerror=alert(1)>']), false);
});

test('a wrong radio choice earns zero', () => {
  assert.equal(core.gradeQuestion(questions[2], ['post']), false);
});

test('every offered radio distractor is wrong and each key is offered', () => {
  for (const question of questions.filter(question => question.type === 'radio')) {
    assert.ok(question.options.some(option => option[0] === question.correct[0]));
    for (const [value] of question.options) assert.equal(core.gradeQuestion(question, [value]), question.correct.includes(value));
  }
});

test('checkbox answers accept all correct options in any order', () => {
  assert.equal(core.gradeQuestion(questions[5], ['options', 'get', 'head']), true);
});

test('checkbox answers reject a missing correct option', () => {
  assert.equal(core.gradeQuestion(questions[5], ['get', 'head']), false);
});

test('checkbox answers reject an extra wrong option and selecting everything', () => {
  assert.equal(core.gradeQuestion(questions[5], ['get', 'head', 'options', 'post']), false);
  assert.equal(core.gradeQuestion(questions[5], ['get', 'head', 'options', 'post', 'delete']), false);
});

test('a blank attempt fails with ten incorrect question results', () => {
  const result = core.gradeAttempt(questions, {});
  assert.equal(result.score, 0);
  assert.equal(result.passed, false);
  assert.equal(result.items.filter(item => !item.correct).length, 10);
});

test('6 out of 10 fails while exactly 7 out of 10 passes', () => {
  for (const score of [6, 7]) {
    const partial = Object.fromEntries(Object.entries(answerKey).slice(0, score));
    const result = core.gradeAttempt(questions, partial);
    assert.equal(result.score, score);
    assert.equal(result.passed, score === 7);
  }
});

test('elapsed time is clamped at ten minutes after a delayed clock tick', () => {
  assert.equal(core.LIMIT_MS, 600000);
  assert.equal(core.elapsedMs(1000, 31000), 30000);
  assert.equal(core.elapsedMs(1000, 601000), 600000);
  assert.equal(core.elapsedMs(1000, 902000), 600000);
  assert.equal(core.elapsedMs(2000, 1000), 0);
});

test('elapsed times are formatted as minutes and seconds', () => {
  assert.equal(core.formatTime(0), '00:00');
  assert.equal(core.formatTime(59000), '00:59');
  assert.equal(core.formatTime(60000), '01:00');
  assert.equal(core.formatTime(600000), '10:00');
});
