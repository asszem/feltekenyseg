import { copy, message } from './site-copy.js';
export function init() {
  const exercise = document.querySelector('.sorting-exercise');
  const pool = exercise.querySelector('.sort-pool');
  const cards = [...pool.querySelectorAll('.sort-card')];
  const zones = exercise.querySelectorAll('.sort-zone');
  const feedback = exercise.querySelector('.sort-feedback');
  const reset = exercise.querySelector('.sort-reset');
  const card = exercise.closest('.exercise');
  const indicator = card.querySelector('.exercise-completion');

  function setCompletion(complete) {
    card.classList.toggle('is-complete', complete);
    indicator.setAttribute('aria-label', complete ? copy.complete : copy.incomplete);
  }
  let selected = null;
  let dragged = null;

  function select(card) {
    selected?.setAttribute('aria-pressed', 'false');
    selected = card;
    selected?.setAttribute('aria-pressed', 'true');
  }

  function report(message, result) {
    feedback.textContent = message;
    feedback.dataset.result = result;
  }

  function place(card, zone, moveFocus) {
    if (!card) {
      report(copy.sortingSelect, '');
      return;
    }
    if (card.dataset.category !== zone.dataset.zone) {
      report(message(copy.sortingIncorrect, { example: card.textContent }), 'incorrect');
      return;
    }

    select(null);
    card.hidden = true;
    const match = document.createElement('p');
    match.textContent = card.textContent;
    zone.querySelector('.sort-matches').append(match);
    reset.hidden = false;
    const remaining = cards.find((item) => !item.hidden);
    report(remaining ? message(copy.sortingCorrect, { example: card.textContent }) : copy.sortingDone, 'correct');
    setCompletion(!remaining);
    if (moveFocus) (remaining ?? reset).focus();
  }

  for (const card of cards) {
    card.addEventListener('click', () => select(selected === card ? null : card));
    card.addEventListener('dragstart', (event) => {
      dragged = card;
      select(card);
      event.dataTransfer.setData('text/plain', card.textContent);
      event.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
      dragged = null;
      for (const zone of zones) zone.classList.remove('is-over');
    });
  }

  for (const zone of zones) {
    zone.querySelector('button').addEventListener('click', () => place(selected, zone, true));
    zone.addEventListener('dragover', (event) => {
      if (!dragged) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      zone.classList.add('is-over');
    });
    zone.addEventListener('dragleave', (event) => {
      if (!zone.contains(event.relatedTarget)) zone.classList.remove('is-over');
    });
    zone.addEventListener('drop', (event) => {
      if (!dragged) return;
      event.preventDefault();
      zone.classList.remove('is-over');
      place(dragged, zone, false);
    });
  }

  reset.addEventListener('click', () => {
    select(null);
    for (const card of cards) card.hidden = false;
    for (const zone of zones) zone.querySelector('.sort-matches').replaceChildren();
    report('', '');
    setCompletion(false);
    reset.hidden = true;
    cards[0].focus();
  });
  exercise.hidden = false;
}
