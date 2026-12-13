import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { renderInlineMarkdown, unescape } from '../scripts/render-content.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const steps = JSON.parse(await read('content/journey.json'));

test('home and chapter headers render all four theme choices and load the selector', async () => {
  for (const [path, assetsPrefix] of [['dist/index.html', './'], ['dist/understanding/index.html', '../']]) {
    const page = await read(path);
    const [, attributes, picker] = page.match(/<details class="theme-picker"([^>]*)>([\s\S]*?)<\/details>/) ?? [];
    assert.ok(picker, path);
    assert.doesNotMatch(attributes, /\bhidden\b/, path);
    assert.match(picker, /<summary aria-label="Színtéma">/);
    const groups = [...picker.matchAll(/role="group" aria-labelledby="([^"]+)">\s*<span id="\1" class="theme-group-label">([^<]+)<\/span>([\s\S]*?)<\/div>/g)];
    assert.deepEqual(groups.map(([, , label, options]) => [
      label,
      [...options.matchAll(/data-theme-option="([^"]+)"/g)].map(([, theme]) => theme),
    ]), [['Sötét témák', ['green', 'lavender']], ['Világos témák', ['sand', 'sky']]]);
    const options = [...picker.matchAll(/data-theme-option="([^"]*)" aria-pressed="(true|false)"/g)];
    assert.deepEqual(options.map(([, theme, pressed]) => [theme, pressed]), [
      ['green', 'true'],
      ['lavender', 'false'],
      ['sand', 'false'],
      ['sky', 'false'],
    ]);
    assert.ok(page.includes(`href="${assetsPrefix}assets/css/header.css"`), path);
    assert.ok(page.includes(`src="${assetsPrefix}assets/js/theme-picker.js"`), path);
  }
});

test('the understanding chapter renders its topics in the intended order', async () => {
  const page = await read('dist/understanding/index.html');
  const headings = [...page.matchAll(/<article\b[^>]*data-card-type="information"[^>]*><h2><span[^>]*><\/span>([^<]+)<\/h2>/g)];
  assert.deepEqual(headings.map(([, title]) => unescape(title)), [
    '1. Mi a féltékenység?',
    '2. A féltékenység mint jelzés',
    '3. Az érzéstől a reakcióig',
    '4. Féltékenység és irigység',
    '5. Féltékenység és fájdalom',
    '6. Miért szégyelljük a féltékenységet?',
  ]);
});

test('inline formatting escapes HTML and preserves line breaks within existing blocks', async () => {
  assert.equal(
    renderInlineMarkdown('**Fontos** és *hangsúlyos*\r\n\n**<img src=x>** & *lezáratlan'),
    '<strong>Fontos</strong> és <em>hangsúlyos</em><br><br><strong>&lt;img src=x&gt;</strong> &amp; *lezáratlan',
  );
  assert.equal(renderInlineMarkdown('1 * 2 * 3 és ***szöveg***'), '1 * 2 * 3 és ***szöveg***');
  const page = await read('dist/resources/index.html');
  assert.match(page, /<em>Psychologia Hungarica Caroliensis<\/em>/);
});

test('resource filters start with all and list each category once in resource order', async () => {
  const resources = JSON.parse(await read('content/resources/resources.json'));
  const page = await read('dist/resources/index.html');
  const filters = [...page.matchAll(/data-resource-filter="([^"]*)" aria-pressed="(true|false)"/g)];
  assert.deepEqual(filters.map(([, category, pressed]) => [unescape(category), pressed]), [
    ['', 'true'],
    ...[...new Set(resources.map(({ classification }) => classification))]
      .map((category) => [category, 'false']),
  ]);
  assert.match(page, /src="\.\.\/assets\/js\/resource-filters\.js"/);
  assert.equal((page.match(/data-card-type="resource"/g) ?? []).length, resources.length);
  const badges = [...page.matchAll(/<button class="resource-kind" type="button" data-kind="([^"]+)" disabled>/g)];
  assert.deepEqual(badges.map(([, category]) => unescape(category)), resources.map(({ classification }) => classification));
});

test('resource titles link to the same URL as their open-resource links', async () => {
  const page = await read('dist/resources/index.html');
  const cards = [...page.matchAll(/<article\b[^>]*data-card-type="resource">([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length > 0);
  for (const [, card] of cards) {
    const title = card.match(/<h2>[^]*?<a href="([^"]+)"/);
    const link = card.match(/class="resource-link" href="([^"]+)"/);
    assert.ok(title && link);
    assert.equal(title[1], link[1]);
  }
});

test('the guide starts at the first chapter and advances through each configured step', async () => {
  const homepage = await read('dist/index.html');
  assert.ok(homepage.includes(`class="start-journey" href="./${steps[0].id}/"`));

  assert.doesNotMatch(homepage, /class="journey"/);

  for (const [position, { id, showInMenu }] of steps.entries()) {
    const page = await read(`dist/${id}/index.html`);
    const next = steps[position + 1];
    const destination = next ? `../${next.id}/` : '../';

    assert.doesNotMatch(page, /class="journey"/, id);
    const header = page.match(/<header\b[^>]*>[\s\S]*?<\/header>/)[0];
    assert.equal(header.includes(`href="#${id}" aria-current="page"`), showInMenu !== false, id);
    assert.ok(page.includes(`class="chapter-next" href="${destination}"`), id);
    if (next) assert.match(page, /class="chapter-next"[^>]*><span>Következő<\/span>/, id);
  }
});

test('standalone guide pages expose consistent routes and assets for in-place navigation', async () => {
  const homepage = await read('dist/index.html');
  const extractRoutes = (page) => JSON.parse(page.match(/id="site-routes">([^<]+)<\/script>/)[1]);
  const routes = extractRoutes(homepage);
  assert.ok(['', 'exercises/', 'my-answers/', 'qr-code/'].every((route) => routes.includes(route)));
  assert.ok(steps.every(({ id }) => routes.includes(id + '/')));
  assert.equal(new Set(routes).size, routes.length);

  for (const route of routes) {
    const page = await read(`dist/${route}index.html`);
    assert.deepEqual(extractRoutes(page), routes);
    assert.match(page, /<main id="main" tabindex="-1">/);
    assert.match(page, /<footer id="site-footer"/);
    const assets = [...page.matchAll(/data-page-(?:module|style) (?:src|href)="([^"]+)"/g)];
    for (const [, asset] of assets) {
      assert.match(asset, /^\.\.\/assets\/(?:js|css)\//);
      assert.ok(await read(`dist/${route}${asset}`), asset);
    }
  }
});

test('the three reflection chapters offer download and print above chapter navigation', async () => {
  for (const id of ['understanding', 'when-i-am-jealous', 'when-partner-is-jealous']) {
    const page = await read(`dist/${id}/index.html`);
    assert.match(page, /src="\.\.\/assets\/js\/chapter-export\.js"/);
    assert.match(page, /class="[^"]*chapter-export-actions" hidden>\s*<button[^>]*data-download-chapter>Letöltés<\/button>\s*<button[^>]*data-print-chapter>Nyomtatás<\/button>\s*<\/div>\s*<nav class="chapter-links"/);
  }
});

test('the shared footer opens the QR presentation page', async () => {
  const image = 'assets/images/qr-code.png';
  const [original, built] = await Promise.all(
    [image, `dist/${image}`].map((path) => readFile(new URL(path, root))),
  );
  assert.deepEqual(built, original);

  for (const [path, prefix] of [
    ['dist/index.html', './'],
    ['dist/understanding/index.html', '../'],
  ]) {
    const page = await read(path);
    const footer = page.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer?.includes(`href="${prefix}qr-code/">QR-kód megnyitása</a>`));
  }

  const page = await read('dist/qr-code/index.html');
  const siteUrl = (await read('dist/index.html')).match(/property="og:url" content="([^"]+)"/)[1];
  assert.match(page, /<header\b[\s\S]*?<main\b[\s\S]*?<section id="qr-code">[\s\S]*?<footer\b/);
  assert.match(page, /<h1 hidden>QR-kód<\/h1>/);
  assert.ok(page.includes(`<a href="${siteUrl}">${siteUrl}</a></p>\n  <img src="../${image}"`));
});

test('exercises have standalone answer controls and no suggestions panel', async () => {
  const page = await read('dist/exercises/index.html');
  assert.match(page, /class="save-exercise-answers"/);
  assert.doesNotMatch(page, /exercise-filter|data-categories=/);
  assert.match(page, /class="exercise-meta">[^<]*perc/);
  assert.doesNotMatch(page, /exercise-plan|Ugrás a javaslataimhoz|Személyes következő lépések/);
});

test('each information card has an optional reflection card', async () => {
  const page = await read('dist/understanding/index.html');
  assert.match(page, /<aside class="privacy-note reflection-intro"[\s\S]*?Értem<\/button>\s*<\/aside>\s*<h1 tabindex="-1">A féltékenység megértése<\/h1>\s*<div class="reflection-pair">\s*<article id="jealousy-introduction"[\s\S]*?id="jealousy-example"[\s\S]*?<\/article>\s*<details class="reflection-card" data-card-type="reflection" id="first-feelings"/);
  assert.equal([...page.matchAll(/class="reflection-pair"/g)].length, 6);
  const cards = [...page.matchAll(/<details class="reflection-card" data-card-type="reflection" id="([^"]+)" open>([\s\S]*?)<\/details>/g)];
  assert.equal(cards.length, 6);
  for (const [, id, body] of cards) {
    const keys = [...body.matchAll(/data-reflection-answer="([^"]+)"/g)].map(([, key]) => key);
    assert.ok(keys.length >= 3, id);
    assert.equal(new Set(keys).size, keys.length, id);
    assert.equal([...body.matchAll(/placeholder="(?!Például\s|Példa:)[^"]+"/g)].length, keys.length, id);
    assert.doesNotMatch(body, /class="reflection-continue"/, id);
    assert.match(body, /class="reflection-clear"/, id);
  }
  assert.match(page, /src="..\/assets\/js\/reflection-cards\.js"/);
});

test('My Answers has a dedicated page and a link from every chapter', async () => {
  for (const [path, destination] of [
    ['dist/index.html', './my-answers/'],
    ['dist/understanding/index.html', '../my-answers/'],
    ['dist/exercises/index.html', '../my-answers/'],
  ]) {
    const page = await read(path);
    assert.ok(page.includes(`id="my-answers-link" href="${destination}"`));
    assert.match(page, /"first-feelings":"Az első érzéseim"/);
  }
  const page = await read('dist/my-answers/index.html');
  assert.match(page, /<section id="my-answers">/);
  assert.match(page, /<div id="answer-groups" class="answers-groups">/);
  assert.match(page, /class="answers-section-toggle" type="button" aria-controls="answer-groups"/);
  assert.match(page, /<button type="button" class="answers-download">Letöltés<\/button>/);
  assert.match(page, /<button type="button" class="answers-print">Nyomtatás<\/button>/);
  assert.match(page, /<aside class="answers-summary"/);
  assert.match(page, /<dialog id="clear-answers-confirmation"/);
});

test('My Answers filters cover every answer field', async () => {
  const page = await read('dist/my-answers/index.html');
  const { catalog, examples, answerSections } = JSON.parse(page.match(/id="reflection-titles">([^<]+)<\/script>/)[1]);
  const filters = [...page.matchAll(/data-answers-view="([^"]+)"/g)].map(([, route]) => route);
  assert.match(page, /data-answers-view="all" aria-pressed="true"/);
  assert.match(page, /id="exercise-answers" data-answers-view="exercises"/);
  const routes = new Set(Object.values(catalog).map(({ route }) => route));
  assert.deepEqual([...filters].sort(), ['all', ...routes].sort());
  assert.deepEqual(answerSections.map(({ id }) => id).sort(), [...routes].sort());
  for (const [card, { prompts }] of Object.entries(catalog)) {
    assert.equal(examples[card].length, prompts.length, card);
    assert.ok(examples[card].every((sample) => sample.trim()), card);
  }

  for (const route of routes) {
    const source = await read(`dist/${route === 'reflection' ? 'exercises' : route}/index.html`);
    const sourceMarkup = route === 'reflection' ? source.match(/<section id="reflection"[^>]*>([\s\S]*?)<\/section>/)[1]
      : route === 'exercises' ? source.split('<section id="reflection"')[0] : source;
    const cards = [...sourceMarkup.matchAll(/<details class="(?:reflection-card|exercise)" data-card-type="[^"]+" id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)];
    for (const [, id, body] of cards) {
      const fields = [...body.matchAll(/<label class="answer-field">/g)].length;
      if (!fields) continue;
      assert.equal(catalog[id]?.route, route, id);
      assert.equal(catalog[id]?.prompts.length, fields, id);
      assert.equal(catalog[id]?.category, unescape(body.match(/class="reflection-label">([^<]+)<\/span>/)[1]), id);
    }
  }
});

test('the guide renders an icon and semantic type for each card family', async () => {
  for (const [type, route] of Object.entries({
    information: 'understanding', reflection: 'exercises', exercise: 'exercises',
    resource: 'resources', site: 'privacy',
  })) {
    const page = await read(`dist/${route}/index.html`);
    assert.match(page, new RegExp(`data-card-type="${type}"[^>]*>[\\s\\S]*?class="card-icon" aria-hidden="true"`));
  }
});

test('the About card displays its portrait with an icon-free heading', async () => {
  const page = await read('dist/about/index.html');
  assert.match(page, /<section id="about" data-card-type="site">\s*<h1>Rólam<\/h1>/);
  assert.match(page, /<div class="about-intro">\s*<img[^>]+>\s*<div>/);
});

test('understanding topics render one fully linked recommendation per category', async () => {
  const page = await read('dist/understanding/index.html');
  const config = JSON.parse(await read('content/understanding/understanding-recommendations.json'));
  const exercises = await read('dist/exercises/index.html');
  const resources = await read('dist/resources/index.html');
  const copy = JSON.parse(await read('content/shared-site-content.json'));
  const groups = [
    ['resources', copy.relatedResource, 'resources', resources],
    ['support', copy.relatedSupport, 'exercises', exercises],
    ['exercises', copy.relatedExercise, 'exercises', exercises],
    ['techniques', copy.relatedTechnique, 'exercises', exercises],
  ];
  const cards = [...page.matchAll(/<article id="([^"]+)"[^>]*data-card-type="information"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, Object.keys(config).length);
  for (const [, id, body] of cards) {
    const related = body.split('<div class="related-card-links">')[1];
    assert.ok(related, id);
    const blocks = [...related.matchAll(/<a\b[^>]*href="([^"]+)">([\s\S]*?)<\/a>/g)];
    assert.equal(blocks.length, groups.length, id);
    for (const [index, [key, label, route, targetPage]] of groups.entries()) {
      const [, href, tile] = blocks[index];
      const target = config[id][key];
      const actualLabel = tile.match(/<span class="related-card-label">([^<]+)<\/span>/)?.[1];
      assert.equal(unescape(actualLabel), label, id);
      assert.match(tile, /<span class="related-card-title">[^<]+<\/span>/);
      assert.equal(href, `../${route}/#${target}`, id);
      assert.ok(targetPage.includes(`id="${target}"`), target);
    }
  }
  assert.equal(config['feeling-and-reaction'].resources, 'resource-12');
});

test('sorting has its own exercise card and is the reaction topic recommendation', async () => {
  const page = await read('dist/exercises/index.html');
  assert.match(page, /data-card-type="exercise" id="sort-feeling-and-reaction"/);
  assert.match(page, /Hogyan fogalmazzak meg egy kérést\?/);
  assert.equal([...page.matchAll(/class="sort-card"/g)].length, 8);
  assert.match(page, /data-zone="emotion"/);
  assert.match(page, /data-zone="reaction"/);
  assert.match(page, /class="sort-feedback" role="status"/);

  const chapter = await read('dist/understanding/index.html');
  assert.doesNotMatch(chapter, /class="sorting-exercise"/);
  assert.match(chapter, /exercises\/#sort-feeling-and-reaction/);
  assert.doesNotMatch(chapter, /exercises\/#request-or-demand/);
});

test('every exercise separates internal topics from external resources', async () => {
  const page = await read('dist/exercises/index.html');
  const selfCompassion = page.match(/id="self-compassion"[\s\S]*?<\/details>/)?.[0];
  assert.ok(selfCompassion);
  assert.match(selfCompassion, /Kapcsolódó forrás/);
  assert.match(selfCompassion, /href="..\/understanding\/#shame-and-jealousy"/);
  assert.match(selfCompassion, /href="..\/understanding\/#self-awareness-and-pain"/);
  const exercises = JSON.parse(await read('content/exercises/exercises.json'));
  for (const { id } of exercises) {
    const start = page.indexOf(`id="${id}">`);
    assert.ok(start >= 0, id);
    const next = page.indexOf('class="exercise" data-card-type=', start + 1);
    const markup = page.slice(start, next < 0 ? page.indexOf('<section id="reflection"', start) : next);
    assert.match(markup, /Kapcsolódó témák<\/span><a href="(?:\.\.\/|#)/, id);
    assert.match(markup, /Kapcsolódó forrás<\/span><a href="https:\/\//, id);
  }
});

test('the self-knowledge chapter renders every question group as an answerable reflection card', async () => {
  const page = await read('dist/exercises/index.html');
  const groups = JSON.parse(await read('content/reflection/questions.json'));
  assert.match(page, /class="reflection-grid"/);
  assert.match(page, /assets\/js\/reflection-cards\.js/);
  assert.equal([...page.matchAll(/data-reflection-answer=/g)].length,
    groups.reduce((count, { questions }) => count + questions.length, 0));
  assert.equal([...page.matchAll(/class="reflection-column"/g)].length, 2);
  for (const { id } of groups) {
    const tag = page.match(new RegExp(`<details[^>]*id="${id}"[^>]*>`))?.[0];
    assert.ok(tag, id);
    assert.doesNotMatch(tag, /\sopen[\s>]/, id);
  }
});

test('the iceberg exercise has four written prompts and no extra emotion checklist', async () => {
  const page = await read('dist/exercises/index.html');
  const card = page.match(/id="beneath-the-surface"[\s\S]*?<\/details>/)?.[0];
  assert.ok(card);
  assert.equal([...card.matchAll(/<textarea\b/g)].length, 4);
  assert.match(card, /class="save-exercise-answers"/);
  assert.doesNotMatch(card, /emotion-list|Milyen érzések lehetnek még jelen\?/);
});

test('all written answer fields on the guide pages have sample placeholders', async () => {
  for (const route of ['understanding', 'exercises']) {
    const page = await read(`dist/${route}/index.html`);
    const fields = [...page.matchAll(/<textarea\b[^>]*>/g)];
    assert.ok(fields.length > 0, route);
    for (const [field] of fields) assert.match(field, /placeholder="(?!Például\s|Példa:)[^"]+"/, route);
  }
});

test('all written exercises expose answer fields and saving', async () => {
  const page = await read('dist/exercises/index.html');
  const exercises = JSON.parse(await read('content/exercises/exercises.json'));
  for (const { id, fields, examples } of exercises) {
    if (id === 'sort-feeling-and-reaction') continue;
    assert.ok(fields.length > 0, id);
    assert.equal(examples.length, fields.length, id);
    const start = page.indexOf(`id="${id}">`);
    assert.ok(start >= 0, id);
    const next = page.indexOf('class="exercise" data-card-type=', start + 1);
    const markup = page.slice(start, next < 0 ? page.indexOf('<section id="reflection"', start) : next);
    assert.equal([...markup.matchAll(/<textarea\b/g)].length, fields.length, id);
    assert.match(markup, /class="save-exercise-answers"/, id);
  }
});

test('the header restores both personal chapters and merges reflection into Exercises', async () => {
  const page = await read('dist/index.html');
  const header = page.match(/<header\b[\s\S]*?<\/header>/)?.[0];
  assert.ok(header);
  for (const id of ['when-i-am-jealous', 'when-partner-is-jealous']) {
    assert.ok(header.includes(`href="./${id}/"`));
  }
  assert.doesNotMatch(header, /href="[^"]*(?:reflection|together|support)/);
  assert.match(header, />Gyakorlatok és technikák<\/a>/);
  const combined = await read('dist/exercises/index.html');
  assert.match(combined, /id="together"/);
  assert.match(combined, /id="relationship-check-in"/);
  for (const route of ['reflection', 'together']) {
    const oldPage = await read(`dist/${route}/index.html`);
    assert.match(oldPage, /location.replace\('\.\.\/exercises\//);
  }
});

test('the rules and boundaries technique renders the comparison as a four-row table', async () => {
  const page = await read('dist/exercises/index.html');
  const card = page.match(/<details[^>]*id="rules-and-boundaries">([\s\S]*?)<\/details>/)?.[1];
  assert.ok(card);
  const table = card.match(/<table>([\s\S]*?)<\/table>/)?.[1];
  assert.ok(table);
  assert.match(table, /<caption>.*<\/caption>/);
  assert.match(table, /<th scope="col">Szabály<\/th><th scope="col">Kérés vagy közös megállapodás<\/th>/);
  assert.equal((table.match(/<tr><td>.*?<\/td><td>.*?<\/td><\/tr>/g) ?? []).length, 4);
});

test('the shared emergency plan starts with four immediate steps and includes six planning sections', async () => {
  const page = await read('dist/exercises/index.html');
  const card = page.match(/<details[^>]*id="shared-emotional-emergency-plan">([\s\S]*?)<\/details>/)?.[1];
  assert.ok(card);
  const immediate = card.match(/<h3>Mit tegyetek abban a pillanatban\?<\/h3>\s*<ol>([\s\S]*?)<\/ol>/)?.[1];
  assert.ok(immediate);
  assert.equal((immediate.match(/<li>/g) ?? []).length, 4);
  assert.equal((card.match(/<h3>[1-6]\./g) ?? []).length, 6);
  assert.match(card, /Készítsétek el a saját rövid vészforgatókönyveteket/);
});

test('the exercise tabs precede the title and each panel has an introduction', async () => {
  const page = await read('dist/exercises/index.html');
  assert.match(page, /<section id="exercises">\s*<div class="exercise-tabs"[\s\S]*?<\/div>\s*<h1>/);
  assert.match(page, /<div id="exercise-practices">\s*<p>Ezek a rövid gyakorlatok/);
  assert.match(page, /<section id="reflection"[^>]*>\s*<h2>Önismereti kérdések<\/h2>\s*<p>Ezek a kérdések/);
  assert.match(page, /<section id="together"[^>]*>\s*<h2>Közös kapcsolati technikák<\/h2>\s*<p>Ezeket a gyakorlatokat/);
});

test('the common scenarios tab has a description and five expandable scenarios', async () => {
  const exercises = await read('dist/exercises/index.html');
  const personal = await read('dist/when-i-am-jealous/index.html');
  const copy = JSON.parse(await read('content/exercises/page.json'));
  assert.match(exercises, /aria-controls="scenario-support">Kapaszkodók<\/button>/);
  const panel = exercises.match(/<section id="scenario-support">([\s\S]*?)<\/section>/);
  assert.ok(panel);
  assert.ok(panel[1].trimStart().startsWith(`<h2>${copy['scenario-support.heading-1']}</h2>\n<p>${copy['scenario-support.description']}</p>`));
  const summaries = [...panel[1].matchAll(/<details(?: id="[^"]+")?><summary>([^<]+)<\/summary>/g)];
  assert.deepEqual(summaries.map(([, title]) => title),
    Array.from({ length: 5 }, (_, index) => copy[`scenario-support.summary-${index + 1}`]));
  assert.doesNotMatch(personal, /class="scenarios"/);
});

test('the Poliamor kapaszkodók exercise tab renders all six scenarios and their lists', async () => {
  const exercises = await read('dist/exercises/index.html');
  const copy = JSON.parse(await read('content/exercises/page.json'));
  assert.match(exercises, /aria-controls="polyamory-support">Poliamor kapaszkodók<\/button>/);
  const panel = exercises.match(/<section id="polyamory-support">([\s\S]*?)<\/section>/);
  assert.ok(panel);
  const cards = [...panel[1].matchAll(/<details(?: id="[^"]+")?><summary>([^<]+)<\/summary>\s*<ul>([\s\S]*?)<\/ul>\s*<\/details>/g)];
  assert.equal(cards.length, 6);
  for (const [index, [, title, list]] of cards.entries()) {
    const scenario = index + 1;
    assert.equal(title, copy[`polyamory-support.summary-${scenario}`]);
    const items = [...list.matchAll(/<li>([^<]+)<\/li>/g)].map(([, item]) => item);
    assert.deepEqual(items, Array.from({ length: 5 }, (_, item) => copy[`polyamory-support.item-${scenario}-${item + 1}`]));
  }
});

test('all six partner guide steps have a paired reflection card registered on their page', async () => {
  const page = await read('dist/when-partner-is-jealous/index.html');
  const copy = JSON.parse(await read('content/partner-guide/page.json'));
  const { catalog } = JSON.parse(page.match(/<script type="application\/json" id="reflection-titles">([^<]+)<\/script>/)[1]);
  const pairs = [...page.matchAll(/<li><div><h3>([^<]+)<\/h3>[\s\S]*?<\/div>\s*<details class="reflection-card" data-card-type="reflection" id="(partner-step-\d+)" data-step="(\d+)" open>([\s\S]*?)<\/details>\s*<\/li>/g)];
  assert.equal(pairs.length, 6);
  for (const [index, [, title, id, step, card]] of pairs.entries()) {
    assert.equal(step, String(index + 1));
    assert.equal(title, copy[`when-partner-is-jealous.heading-${index + 3}`]);
    assert.ok(card.includes(`<span class="reflection-label">${copy['when-partner-is-jealous.heading-1']}</span><strong>${title}</strong>`));
    assert.equal([...card.matchAll(/data-reflection-answer=/g)].length, 1);
    assert.deepEqual(catalog[id], {
      title,
      category: copy['when-partner-is-jealous.heading-1'],
      route: 'when-partner-is-jealous',
      prompts: [copy[id + '.prompt']],
      numbers: [step],
    });
  }
});

test('emotional first aid includes all configured steps and a no-script continuation', async () => {
  const page = await read('dist/when-i-am-jealous/index.html');
  const homepage = await read('dist/index.html');
  const { steps } = JSON.parse(await read('content/personal-guide/emotional-first-aid.json'));

  assert.equal(steps.length, 7);
  assert.match(homepage, /href="\.\/when-i-am-jealous\/#quick-support"/);
  assert.match(page, /<details class="first-aid-entry" id="quick-support">/);
  assert.match(page, /id="personal-guide-steps" tabindex="-1"/);
  assert.match(page, /class="first-aid-continue" href="#personal-guide-steps"/);

  const renderedSteps = [...page.matchAll(/<section class="first-aid-step" id="first-aid-([^"]+)">([\s\S]*?)<\/section>/g)];
  assert.deepEqual(renderedSteps.map(([, id]) => id), steps.map(({ id }) => id));
  for (const [index, [, , markup]] of renderedSteps.entries()) {
    const { title, paragraphs, closingNote } = steps[index];
    assert.ok(markup.includes(title));
    const expectedParagraphs = closingNote ? [...paragraphs, closingNote] : paragraphs;
    const renderedParagraphs = [...markup.matchAll(/<p>(.*?)<\/p>/g)].map(([, text]) => text);
    assert.deepEqual(renderedParagraphs, expectedParagraphs.map(renderInlineMarkdown));
  }
});
