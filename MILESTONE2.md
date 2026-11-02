# IT 3203 Project Milestone 2

HTTP: The Protocol That Carries the Web

Prepared for Nasir Hassan, Kennesaw State University, Fall 2026.

## Website

- Project: https://nasirhassan225-alt.github.io/web-development/
- Quiz: https://nasirhassan225-alt.github.io/web-development/quiz.html
- Repository: https://github.com/nasirhassan225-alt/web-development

This continues the HTTP Milestone 1 site in its existing repository. All eight
pages include the same navigation menu and share styles.css.

## Running the project

Open index.html in a browser, or serve the directory with a static web server.
There is no build step, package installation, backend, or external JavaScript
dependency. Keep the HTML, CSS, JavaScript, and images together when extracting
the source ZIP. JavaScript must be enabled for the quiz.

## Quiz implementation

- quiz.html contains the dedicated quiz page, form, timer, and result summary.
- quiz-data.js defines ten HTTP questions and the answer key: two text inputs,
  seven radio-button questions, and one checkbox question with three correct options.
- quiz-core.js contains pure grading, normalization, and time-formatting functions.
- quiz.js renders labeled fieldsets and manages start, submit, timeout, and reset.
- styles.css provides the responsive shared design and visible result colors.

Each question is worth one point. Seven of ten points is the passing threshold;
this is an implementation choice because the assignment does not specify one.
Text answers ignore letter case, leading/trailing spaces, and repeated spaces.
Checkbox answers earn the point only if the exact set of correct options is chosen.
Unanswered questions receive zero points.

The timer starts only after Start quiz is selected. A timestamp deadline enforces
the ten-minute limit, including delayed timer callbacks after a background tab
wakes up. The last answers accepted before the deadline are graded at timeout.
Submission locks the inputs, shows PASS or FAIL, points, percentage, and time spent,
then shows the result, score, correct answer, and explanation for every question.

Reset quiz and Retake quiz clear inputs, results, feedback, colors, the timer,
and progress. The user then selects Start quiz for a new attempt. Refreshing the
page also starts a new practice session. No attempt history is saved.

## Validation

Run the automated tests with Node.js:

```sh
node --test tests/quiz-core.test.cjs
```

All 13 tests passed. They cover question types, complete and blank attempts,
6/10 versus 7/10, text normalization, all radio distractors, checkbox subsets and
extra selections, and time limits/formatting. All 103 internal links and asset
references on the eight HTML pages were checked locally.

Browser verification covered a 10/10 passing attempt, a 1/10 failed attempt,
per-question feedback, unanswered questions, extra incorrect checkbox selections,
locked submitted inputs, and a complete reset. Automatic timeout was tested in
an isolated local fixture by advancing its clock ten minutes; the production
timer and production files were unchanged. The narrow layout was checked in a
390 CSS pixel iframe and had no horizontal overflow. Local QA fixture files are
excluded from the deployment and source archive.

## Content improvements

The site now includes safe versus idempotent methods, caching and conditional
requests, and a practical Chrome DevTools walkthrough. References were expanded
with the safe-method section of RFC 9110, TLS 1.3 in RFC 8446, and the official
Chrome DevTools Network reference. HTTP/1.1 start-line wording was clarified.

## Submission

The assignment asks for a clickable live-site URL in the D2L Comments textbox,
a milestone report with screenshots, and the source ZIP. The report and ZIP are
provided separately. Nothing has been submitted to D2L.

## Course tool use

The uploaded guide says not to use tools to generate code. This implementation
was prepared with AI assistance. Review and understand it, and obtain instructor
permission before submitting it under that rule. It should not be represented
as work completed without assistance.
