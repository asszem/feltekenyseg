import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

import { escape, unescape, renderInlineMarkdown, renderExercises, renderQuestions, renderResources } from './render-content.mjs';

import { renderJourney } from './render-journey.mjs';
import { renderFirstAid } from './render-first-aid.mjs';
import { renderUnderstandingRecommendations } from './render-recommendations.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const sectionsDirectory = new URL('src/sections/', root);
const read = (file) => readFile(file, 'utf8');
const contentDirectory = 'content/';
const loadData = async (name) => JSON.parse(await read(new URL(`${contentDirectory}${name}.json`, root)));

async function loadContentTemplate(source, name, contentPath) {
  const [template, values] = await Promise.all([
    read(new URL(`src/${source}/${name}.html`, root)),
    loadData(contentPath),
  ]);
  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    throw new Error(`Expected an object in ${contentDirectory}${contentPath}.json`);
  }
  return template.replace(/\{\{([\w.-]+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(values, key) || typeof values[key] !== 'string') {
      throw new Error(`Missing text for "${key}" in ${contentDirectory}${contentPath}.json`);
    }
    const render = /(?:^|\.)(?:(?:paragraph|item)-\d+|introduction)$/.test(key) ? renderInlineMarkdown : escape;
    return render(values[key]);
  });
}

const files = (await readdir(sectionsDirectory)).filter((file) => file.endsWith('.html')).sort();
const sections = await Promise.all(files.map((file) => {
  const name = file.slice(0, -5);
  return loadContentTemplate('sections', name, `${name.replace(/^\d+-/, '')}/page`);
}));
const template = await read(new URL('index.html', root));
const [exerciseRecords, questions, resources, steps, copy, firstAid, recommendations] = await Promise.all([
  loadData('exercises/exercises'), loadData('reflection/questions'), loadData('resources/resources'), loadData('journey'), loadData('shared-site-content'),
  loadData('personal-guide/emotional-first-aid'),
  loadData('understanding/understanding-recommendations'),
]);
const exercises = await Promise.all(exerciseRecords.map(async (exercise) => {
  if (!/^[a-z0-9-]+$/.test(exercise.id)) throw new Error(`Invalid exercise ID: ${exercise.id}`);
  const body = await loadContentTemplate('exercise-bodies', exercise.id, `exercises/bodies/${exercise.id}`);
  return { ...exercise, body: body.replace(/\r?\n$/, '') };
}));
const understandingIndex = sections.findIndex((section) => section.startsWith('<section id="understanding">'));
const supportPanels = sections.find((section) => section.startsWith('<section id="exercises">'));
const techniques = sections.find((section) => section.startsWith('<section id="together"'));
sections[understandingIndex] = renderUnderstandingRecommendations(sections[understandingIndex], recommendations, {
  exercises, resources, support: supportPanels, together: techniques, copy,
});
const siteCopyData = JSON.stringify(copy).replaceAll('<', '\\u003c');

const home = 'home';
const siteTitle = copy.siteTitle;
const siteUrl = copy.siteUrl;
const route = (id) => id === home ? '' : `${id}/`;
const pages = sections.map((section) => {
  const [, id] = section.match(/^<section id="([^"]+)"/);
  const title = id === home ? siteTitle : unescape(section.match(/<h2\b[^>]*>([^<]+)<\/h2>/)[1]);
  return { id, title, section };
});

const mergedSections = ['reflection', 'together'];
const exercisesPage = pages.find(({ id }) => id === 'exercises');
for (const id of mergedSections) {
  const index = pages.findIndex((page) => page.id === id);
  const [chapter] = pages.splice(index, 1);
  const section = chapter.section.replace(/<(\/?)h([2-4])\b/g, (_, slash, level) => `<${slash}h${Number(level) + 1}`);
  exercisesPage.section = exercisesPage.section.replace(`<!-- ${id}-section -->`, () => section);
}

const exerciseIds = new Set(exercises.map(({ id }) => id));
const exerciseSources = new Map();
for (const section of sections) {
  for (const [, id, body] of section.matchAll(/<article id="([^"]+)"[^>]*data-card-type="information"[^>]*>([\s\S]*?)<\/article>/g)) {
    const title = unescape(body.match(/<h3>([\s\S]*?)<\/h3>/)[1].replace(/<[^>]+>/g, '').trim());
    const targets = new Set([...body.matchAll(/href="#([^"]+)"/g)].map(([, target]) => target));
    for (const target of targets) {
      if (!exerciseIds.has(target)) continue;
      if (!exerciseSources.has(target)) exerciseSources.set(target, []);
      exerciseSources.get(target).push({ id, title });
    }
  }
}

const content = new Map([
  ['exercises', () => renderExercises(exercises, exerciseSources, resources, copy).replace(/<(\/?)h4>/g, '<$1h3>')],
  ['resources', () => renderResources(resources, copy)],
]);
const anchorPages = new Map([['main', null], ['site-footer', null]]);
for (const page of pages) {
  if (page.id !== home) {
    page.section = page.section.replace(/<(\/?)h([2-5])\b/g, (_, slash, level) => `<${slash}h${Number(level) - 1}`);
  }
  if (page.id !== 'about' && page.section.startsWith(`<section id="${page.id}" data-card-type="site">`)) {
    page.section = page.section.replace('<h1>', '<h1><span class="card-icon" aria-hidden="true"></span>');
  }
  const render = content.get(page.id);
  if (render) page.section = page.section.replace(`<!-- ${page.id} -->`, render);
  if (page.id === 'qr-code') page.section = page.section.replaceAll('<!-- site-url -->', () => escape(siteUrl));
  if (page.id === 'when-i-am-jealous') {
    page.section = page.section.replace('<!-- emotional-first-aid -->', () => renderFirstAid(firstAid));
  }
  if (page.id === 'exercises') page.section = page.section.replace('<!-- reflection -->', () => renderQuestions(questions, copy));
  for (const [, anchor] of page.section.matchAll(/\sid="([a-z0-9-]+)"/g)) {
    if (anchorPages.has(anchor)) throw new Error(`Duplicate anchor: ${anchor}`);
    anchorPages.set(anchor, page.id);
  }
}

const reflectionTitles = {};
const reflectionSections = {};
for (const page of pages) {
  page.section = page.section.replace(
    /(<div class="reflection-pair">\s*<article[^>]*>\s*<h2><span class="card-icon" aria-hidden="true"><\/span>)([\s\S]*?<details class="reflection-card" data-card-type="reflection" id="([^"]+)" open>\s*<summary>[^\n]*<strong>([^<]+)<\/strong>)/g,
    (_, heading, content, id, title) => {
      const number = Object.keys(reflectionSections).length + 1;
      reflectionSections[id] = number;
      reflectionTitles[id] = unescape(title);
      return `${heading}${number}. ${content}`;
    },
  );
}
for (const { id, title } of questions) {
  reflectionSections[id] = Object.keys(reflectionSections).length + 1;
  reflectionTitles[id] = title;
}
const answerExamples = Object.fromEntries([...questions, ...exercises]
  .filter(({ examples }) => examples?.length)
  .map(({ id, examples }) => [id, examples]));
const questionCatalog = Object.fromEntries([
  ...questions.map(({ id, title, questions: prompts }) => [
    id, { title, category: copy.reflectionLabel, route: 'reflection', prompts },
  ]),
  ...exercises.filter(({ fields }) => fields.length)
    .map(({ id, title, fields }) => [id, { title, category: copy.exerciseLabel, route: 'exercises', prompts: fields }]),
]);
for (const [, id, attributes, body] of sections.join('\n').matchAll(/<details class="reflection-card"[^>]*id="([^"]+)"([^>]*)>([\s\S]*?)<\/details>/g)) {
  const prompts = [...body.matchAll(/<label class="answer-field"><span>([^<]+)<\/span>/g)].map(([, prompt]) => unescape(prompt));
  if (!Object.hasOwn(reflectionTitles, id)) {
    reflectionTitles[id] = unescape(body.match(/<summary>[^\n]*<strong>([^<]+)<\/strong>/)[1]);
    reflectionSections[id] = Object.keys(reflectionSections).length + 1;
  }
  const step = attributes.match(/\bdata-step="(\d+)"/)?.[1];
  const numbers = step && prompts.map((_, index) => prompts.length === 1 ? step : `${step}.${index + 1}`);
  const category = unescape(body.match(/<span class="reflection-label">([^<]+)<\/span>/)[1]);
  questionCatalog[id] = { title: reflectionTitles[id], category, route: anchorPages.get(id), prompts, numbers };
  answerExamples[id] = [...body.matchAll(/placeholder="([^"]+)"/g)].map(([, sample]) => unescape(sample));
}
const answerRoutes = new Set(Object.values(questionCatalog).map(({ route }) => route));
const answerSections = [...steps, { id: 'reflection', label: copy.reflectionLabel }]
  .filter(({ id }) => answerRoutes.has(id))
  .map(({ id, label }) => ({ id, label: id === 'exercises' ? copy.exercisesLabel : label }));
const reflectionTitleData = JSON.stringify({
  titles: reflectionTitles,
  examples: answerExamples,
  catalog: questionCatalog,
  sections: reflectionSections,
  answerSections,
}).replaceAll('<', '\\u003c');

const ids = new Set(steps.map(({ id }) => id));
if (ids.size !== steps.length || steps.length === 0 || steps.some(({ id, label }) =>
  id === home || !pages.some((page) => page.id === id) || typeof label !== 'string' || !label.trim())) {
  throw new Error('Journey steps must have unique topic IDs and nonempty labels.');
}
const journey = renderJourney(steps, copy);
const chapterExportPages = new Set(['understanding', 'when-i-am-jealous', 'when-partner-is-jealous']);
const siteRoutes = JSON.stringify(pages.map(({ id }) => route(id)));

function renderPage(page) {
  const prefix = page.id === home ? './' : '../';
  const pageTitle = page.id === home ? siteTitle : `${page.title} | ${siteTitle}`;
  const templateCopy = {
    ...copy,
    pageTitle,
    socialTitle: page.title,
    socialUrl: siteUrl + route(page.id),
    socialImageUrl: siteUrl + 'assets/images/social-preview.jpg',
  };
  const legacyLinks = page.id === home ? Object.fromEntries([...anchorPages]
    .filter(([, owner]) => owner && owner !== home)
    .map(([anchor, owner]) => [anchor, `./${route(owner)}${anchor === owner ? '' : `#${anchor}`}`])) : null;

  const position = steps.findIndex(({ id }) => id === page.id);
  const hasChapterExport = chapterExportPages.has(page.id);
  const chapterActions = hasChapterExport ? `
    <div class="answers-export-actions guide-card-exports chapter-export-actions" hidden>
      <button type="button" data-download-chapter>${escape(copy.downloadCard)}</button>
      <button type="button" data-print-chapter>${escape(copy.printCard)}</button>
    </div>` : '';
  const pageContent = page.id === home
    ? page.section.replace('<!-- journey-start -->', () => journey.start)
    : page.section + chapterActions + journey.chapterEnd(position);

  return template
    .replaceAll('<!-- journey-menu -->', () => journey.menu)
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const value = templateCopy[key];
      if (typeof value !== 'string') throw new Error(`Missing template copy: ${key}`);
      return escape(value);
    })
    .replaceAll('"./assets/', `"${prefix}assets/`)
    .replace('<!-- site-routes -->', `<script type="application/json" id="site-routes">${siteRoutes}</script>`)
    .replace('<!-- qr-page-styles -->', page.id === 'qr-code' ?
      `<link rel="stylesheet" data-page-style href="${prefix}assets/css/qr-code.css">` : '')
    .replace('<!-- exercise-script -->', page.id === 'exercises' ?
      `<script type="module" data-page-module src="${prefix}assets/js/exercises.js"></script>` : '')
    .replace('<!-- resource-script -->', page.id === 'resources' ?
      `<script type="module" data-page-module src="${prefix}assets/js/resource-filters.js"></script>` : '')
    .replace('<!-- chapter-export-script -->', hasChapterExport ?
      `<script type="module" data-page-module src="${prefix}assets/js/chapter-export.js"></script>` : '')
    .replace('<!-- first-aid-assets -->', page.id === 'when-i-am-jealous' ?
      `<link rel="stylesheet" data-page-style href="${prefix}assets/css/emotional-first-aid.css">
  <script type="module" data-page-module src="${prefix}assets/js/emotional-first-aid.js"></script>` : '')
    .replace('<!-- reflection-assets -->', () => {
      const hasReflection = page.section.includes('data-reflection-answer=');
      const styles = hasReflection || page.id === 'exercises'
        ? `<link rel="stylesheet" data-page-style href="${prefix}assets/css/reflection-cards.css">` : '';
      return hasReflection ? `${styles}
  <script type="module" data-page-module src="${prefix}assets/js/reflection-cards.js"></script>` : styles;
    })
    .replace('<!-- reflection-titles -->', () =>
      `<script type="application/json" id="reflection-titles">${reflectionTitleData}</script>`)
    .replace('<!-- site-copy -->', () =>
      `<script type="application/json" id="site-copy">${siteCopyData}</script>`)
    .replace('<!-- sorting-assets -->', page.section.includes('class="sorting-exercise"') ?
      `<link rel="stylesheet" data-page-style href="${prefix}assets/css/sorting-exercise.css">
  <script type="module" data-page-module src="${prefix}assets/js/sorting-exercise.js"></script>` : '')
    .replace('<!-- sections -->', () => pageContent)
    .replace(/href="#([a-z0-9-]+)"/g, (original, anchor) => {
      if (!anchorPages.has(anchor)) throw new Error(`Unknown anchor: ${anchor}`);
      const owner = anchorPages.get(anchor);
      if (anchor === page.id) return original + ' aria-current="page"';
      if (!owner || owner === page.id) return original;
      const fragment = anchor === owner ? '' : `#${anchor}`;
      return `href="${prefix}${route(owner)}${fragment}"`;
    })
    .replace('</body>', () => legacyLinks ?
      `  <script type="application/json" id="legacy-links">${JSON.stringify(legacyLinks)}</script>\n</body>` :
      '</body>');
}

await mkdir(output, { recursive: true });
await cp(new URL('assets/', root), new URL('assets/', output), { recursive: true });
for (const page of pages) {
  const directory = new URL(route(page.id), output);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), renderPage(page));
}

for (const id of mergedSections) {
  const directory = new URL(`${id}/`, output);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), `<!doctype html>
<html lang="hu">
<meta charset="utf-8">
<title>${escape(copy.legacyExerciseTitle)} | ${escape(siteTitle)}</title>
<link rel="canonical" href="${escape(siteUrl + 'exercises/')}">
<p><a href="../exercises/#${id}">${escape(copy.legacyExerciseLink)}</a></p>
<script>location.replace('../exercises/' + location.search + (location.hash || '#${id}'));</script>
</html>
`);
}
