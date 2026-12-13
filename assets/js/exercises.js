import { copy } from './site-copy.js';
import { init as initTabs } from './exercise-tabs.js';
import { init as initExports } from './guide-card-exports.js';
import { createAnswerActions, createAnswerBubble } from './answer-editor.js';
import { clearAnswerCard, editAnswer, getAnswers, notifyAnswers, observeAnswers, saveExercise } from './reflection-storage.js';

export function init({ signal }) {
  initTabs({ signal });
  initExports();

  const exercises = [...document.querySelectorAll('.exercise')];

  function openLinkedExercise() {
    const exercise = exercises.find((card) => `#${card.id}` === location.hash);
    if (!exercise) return;

    exercise.open = true;
    exercise.scrollIntoView();
  }

  window.addEventListener('hashchange', openLinkedExercise, { signal });
  document.querySelector('main').addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash === location.hash) openLinkedExercise();
  });
  openLinkedExercise();

  const refreshSaved = [];
  for (const button of document.querySelectorAll('.save-exercise-answers')) {
    const exercise = button.closest('.exercise');
    const status = exercise.querySelector('.copy-status');
    const confirmation = exercise.querySelector('.exercise-saved');
    const clear = exercise.querySelector('.exercise-clear');
    const answersLink = confirmation.querySelector('a');
    answersLink.hash = 'exercise-answers';
    const indicator = exercise.querySelector('.exercise-completion');
    const title = exercise.querySelector('.exercise-title').textContent;
    const fields = [...exercise.querySelectorAll('.answer-field textarea')];

    let savedValues = fields.map(() => '');

    function updateButton() {
      const complete = fields.every((field) => field.value.trim());
      const saved = complete && fields.every((field, index) => field.value.trim() === savedValues[index]);
      button.hidden = saved;
      confirmation.hidden = !saved;
      clear.hidden = !fields.some((field) => field.value.length) && !savedValues.some(Boolean);
      button.disabled = !complete;
      exercise.classList.toggle('is-complete', complete);
      indicator.setAttribute('aria-label', complete ? copy.complete : copy.incomplete);
      button.textContent = button.disabled
        ? copy.saveBlocked
        : copy.saveAnswers;
    }

    const editors = fields.map((field, index) => {
      const label = field.closest('label');
      const question = label.querySelector('span').textContent;
      const { button: review, text: response } = createAnswerBubble(question);
      review.classList.add('reflection-response');
      response.classList.add('reflection-answer');
      review.hidden = true;
      const editor = document.createElement('div');
      label.before(editor);
      const { actions, done, cancel, remove } = createAnswerActions();
      editor.append(label, actions, review);
      actions.hidden = true;
      let original = field.value;

      function showReview(complete) {
        const focused = editor.contains(document.activeElement);
        if (!focused) actions.hidden = true;
        const show = complete && !focused;
        label.hidden = show;
        review.hidden = !show;
        if (show) response.textContent = field.value;
      }

      review.addEventListener('click', () => {
        review.hidden = true;
        label.hidden = false;
        field.focus();
      });
      field.addEventListener('focus', () => {
        if (actions.hidden) original = field.value;
        actions.hidden = false;
      });
      function finish() {
        actions.hidden = true;
        button.focus({ preventScroll: true });
        if (document.activeElement !== button) exercise.querySelector('summary').focus();
        updateButton();
        updateReviews();
      }
      done.addEventListener('click', finish);
      cancel.addEventListener('click', () => {
        field.value = original;
        finish();
      });
      remove.addEventListener('click', () => {
        if (savedValues[index] && !editAnswer({ card: exercise.id, route: 'exercises', id: index + 1 }, '')) {
          status.textContent = copy.removeAnswerError;
          return;
        }
        field.value = '';
        savedValues[index] = '';
        notifyAnswers();
        finish();
      });
      field.addEventListener('input', () => {
        status.textContent = '';
        updateButton();
      });
      editor.addEventListener('focusout', (event) => {
        if (editor.contains(event.relatedTarget) || event.relatedTarget === button || event.relatedTarget === clear) return;
        actions.hidden = true;
        requestAnimationFrame(updateReviews);
      });
      return showReview;
    });

    function updateReviews() {
      const complete = fields.every((field) => field.value.trim());
      for (const showReview of editors) showReview(complete);
    }

    refreshSaved.push((answers) => {
      const values = fields.map((_, index) =>
        answers.find(({ card, id }) => card === exercise.id && id === index + 1)?.answer ?? '');
      fields.forEach((field, index) => {
        if (field.value.trim() === savedValues[index]) field.value = values[index];
      });
      savedValues = values;
      updateButton();
      updateReviews();
    });

    clear.addEventListener('click', () => {
      if (!clearAnswerCard({ card: exercise.id, route: 'exercises' })) {
        status.textContent = copy.clearExerciseError;
        return;
      }
      for (const field of fields) field.value = '';
      status.textContent = '';
      notifyAnswers();
      fields[0]?.focus({ preventScroll: true });
    });

    button.addEventListener('click', () => {
      updateButton();
      if (button.disabled) return;
      const questions = fields.map((field, index) => ({
        id: index + 1,
        question: field.closest('label').querySelector('span').textContent,
        answer: field.value.trim(),
      }));
      if (saveExercise(exercise.id, title, questions)) {
        savedValues = questions.map(({ answer }) => answer);
        status.textContent = '';
        notifyAnswers();
        answersLink.focus({ preventScroll: true });
        updateReviews();
      } else status.textContent = copy.saveError;
    });
  }

  function refreshSavedExercises() {
    const answers = getAnswers().filter(({ route }) => route === 'exercises');
    for (const refresh of refreshSaved) refresh(answers);
  }
  observeAnswers(refreshSavedExercises, undefined, signal);
  refreshSavedExercises();
}
