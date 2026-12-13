import { copy } from './site-copy.js';
import { createReportDocument, downloadAnswerReport, printAnswerReport, replaceReportAnswerFields } from './answers-export.js';

export function init() {
  const toast = document.createElement('div');
  toast.className = 'answers-toast';
  toast.setAttribute('role', 'status');
  document.querySelector('main').append(toast);
  let toastTimer;

  function cardReport(body, title) {
    const report = createReportDocument(title);
    const main = report.querySelector('main');
    const content = body.cloneNode(true);
    replaceReportAnswerFields(body, content);
    // Keep the sorting examples even if they have already been placed.
    for (const pool of content.querySelectorAll('.sort-pool')) {
      const examples = document.createElement('ul');
      for (const option of pool.querySelectorAll('.sort-card')) {
        const item = document.createElement('li');
        item.textContent = option.textContent;
        examples.append(item);
      }
      pool.replaceWith(examples);
    }
    content.querySelectorAll('summary, button, .guide-card-exports, .sort-zones, [role="status"], [hidden]')
      .forEach((element) => element.remove());
    for (const link of content.querySelectorAll('a[href]')) link.href = link.href;
    main.append(...content.childNodes);
    return report;
  }

  function plainText(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.nodeName === 'BR') return '\n';
    if (node.nodeName === 'TR') return [...node.cells].map((cell) => plainText(cell).trim()).join(' | ') + '\n';
    const text = [...node.childNodes].map(plainText).join('');
    if (node.nodeName === 'LI') return '• ' + text.trim() + '\n';
    if (node.matches?.('h1,h2,h3,h4,p,ul,ol,blockquote,div,caption,table')) return '\n' + text.trim() + '\n';
    return text;
  }

  async function copyReport(report) {
    try {
      await navigator.clipboard.writeText(plainText(report.querySelector('main')).replace(/\n{3,}/g, '\n\n').trim());
      toast.textContent = copy.answersCopied;
    } catch {
      toast.textContent = copy.copyAnswersError;
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 2500);
  }

  for (const card of document.querySelectorAll(`
    #exercise-practices .exercise,
    #scenario-support .scenarios > details,
    #polyamory-support .scenarios > details,
    #together .relationship-technique
  `)) {
    const body = card.querySelector('.exercise-body, .relationship-technique-body') ?? card;
    const summary = card.querySelector('summary');
    const title = (summary.querySelector('.exercise-title, .reflection-title-line > strong') ?? summary).textContent.trim();
    const actions = document.createElement('div');
    actions.className = 'answers-export-actions guide-card-exports';
    for (const [label, action] of [
      [copy.copyCard, copyReport],
      [copy.downloadCard, (report) => downloadAnswerReport('<!doctype html>\n' + report.documentElement.outerHTML, title)],
      [copy.printCard, (report) => printAnswerReport('<!doctype html>\n' + report.documentElement.outerHTML)],
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => action(cardReport(body, title)));
      actions.append(button);
    }
    body.append(actions);
  }
}
