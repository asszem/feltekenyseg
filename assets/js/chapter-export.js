import { createReportDocument, downloadAnswerReport, printAnswerReport, replaceReportAnswerFields } from './answers-export.js';

export function init() {
  const actions = document.querySelector('.chapter-export-actions');
  const chapter = actions.previousElementSibling;
  const title = chapter.querySelector('h1').textContent.trim();

  function chapterReport() {
    const report = createReportDocument(title);
    const content = chapter.cloneNode(true);
    content.querySelector('h1').remove();

    const firstAidDialog = content.querySelector('.first-aid-dialog');
    if (firstAidDialog) firstAidDialog.replaceWith(...firstAidDialog.childNodes);
    content.querySelectorAll('.first-aid-step[inert]').forEach((step) => { step.inert = false; });
    replaceReportAnswerFields(chapter, content);
    content.querySelectorAll([
      'button', '[hidden]', '[role="status"]', '.card-icon', '.answer-editor-actions', '.reflection-actions', '.first-aid-toolbar',
      '.first-aid-progress', '.first-aid-breath', '.first-aid-controls', '.first-aid-pace', '.first-aid-continue',
    ].join(',')).forEach((element) => element.remove());
    for (const details of content.querySelectorAll('details')) details.open = true;
    for (const link of content.querySelectorAll('a[href]')) {
      if (!link.getAttribute('href').startsWith('#')) link.href = link.href;
    }

    const styles = report.createElement('style');
    styles.textContent = `
      body { max-width: 70rem; }
      main > section { margin-block: 0; }
      h2, h3, summary { break-after: avoid; }
      .reflection-pair, .guide-steps > li {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: start;
        gap: clamp(.5rem, 2vw, 1.5rem);
        margin-block: 0 1rem;
      }
      .reflection-pair { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
      .guide-steps { list-style: none; padding: 0; }
      .reflection-card, .reflection-pair > article {
        border: 1px solid #ccc;
        border-radius: .5rem;
        padding: clamp(.4rem, 1.5vw, .875rem);
      }
      .reflection-pair > article > :first-child, .guide-steps > li > div > :first-child { margin-top: 0; }
      .reflection-card summary { display: block; }
      .reflection-label { display: block; color: #444; font-size: .85em; }
      .related-card-links { display: grid; gap: .5rem; }
      .related-card-label { display: block; font-size: .85em; }
      @media print {
        body { max-width: none; }
        .reflection-pair, .guide-steps > li { break-inside: avoid; }
      }
    `;
    report.head.append(styles);
    report.querySelector('main').append(content);
    return '<!doctype html>\n' + report.documentElement.outerHTML;
  }

  actions.querySelector('[data-download-chapter]').addEventListener('click', () => downloadAnswerReport(chapterReport(), title));
  actions.querySelector('[data-print-chapter]').addEventListener('click', () => printAnswerReport(chapterReport()));
  actions.hidden = false;
}
