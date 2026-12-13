const needsFallback = !CSS.supports('field-sizing', 'content');

export function fitAnswerPlaceholder(field) {
  if (!needsFallback || !field.placeholder) return;
  const wrapper = document.createElement('span');
  wrapper.className = 'answer-placeholder-fit';
  wrapper.dataset.placeholder = field.placeholder;
  field.replaceWith(wrapper);
  wrapper.append(field);
}

export function init() {
  for (const field of document.querySelectorAll('.answer-field textarea[placeholder]')) {
    fitAnswerPlaceholder(field);
  }
}
