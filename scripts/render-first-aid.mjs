import { escape, renderInlineMarkdown } from './render-content.mjs';

export function renderFirstAid({ title, introduction, labels, steps }) {
  const ids = new Set(steps.map(({ id }) => id));
  if (steps.length !== 7 || ids.size !== steps.length ||
      steps.some(({ id, paragraphs }) => !/^[a-z0-9-]+$/.test(id) || !paragraphs.length)) {
    throw new Error('Emotional first aid requires seven steps with unique IDs and text.');
  }

  const paragraphs = (values) => values.map((text) => `<p>${renderInlineMarkdown(text)}</p>`).join('\n');
  const label = (key) => escape(labels[key]);
  return `<details class="first-aid-entry" id="quick-support">
    <summary>${escape(title)}</summary>
    ${paragraphs(introduction)}
    <button class="first-aid-start" type="button" aria-haspopup="dialog" hidden>${label('start')}</button>
    <div class="first-aid-panel">
      <div class="first-aid-toolbar" hidden>
        <span id="first-aid-title">${label('exercise')}</span>
        <span class="first-aid-count" role="status"></span>
      </div>
      <div class="first-aid-progress" aria-hidden="true" hidden>
        ${steps.map(() => '<span></span>').join('')}
      </div>
      <div class="first-aid-steps">
      ${steps.map(({ id, title, paragraphs: body, closingNote }, index) => `
      <section class="first-aid-step" id="first-aid-${id}">
        <h3 tabindex="-1">${escape(title)}</h3>
        ${index === 0 ? '<div class="first-aid-breath" aria-hidden="true" hidden></div>' : ''}
        ${paragraphs(body)}
        ${index === steps.length - 1 ? `<div class="first-aid-check-in">
          <h4>${label('checkIn')}</h4>
          <p>${renderInlineMarkdown(closingNote)}</p>
          <button class="first-aid-restart" type="button" hidden>${label('restart')}</button>
          <a class="first-aid-continue" href="#personal-guide-steps">${label('continue')}</a>
        </div>` : ''}
      </section>`).join('')}
      </div>
      <p class="first-aid-pace" hidden>${label('pace')}</p>
      <div class="first-aid-controls" hidden>
        <button class="first-aid-back" type="button" hidden>${label('back')}</button>
        <button class="first-aid-next" type="button">${label('next')}</button>
        <button class="first-aid-close" type="button">${label('close')}</button>
      </div>
    </div>
  </details>`;
}
