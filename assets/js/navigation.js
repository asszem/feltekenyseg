import { copy } from './site-copy.js';
import { init as initPlaceholders } from './answer-placeholder-size.js';
import { init as initMyAnswers, initBadge } from './my-answers.js';

const header = document.querySelector('.site-header');
const mobileMenu = header.querySelector('.mobile-nav');
let main = document.querySelector('#main');
let footer = document.querySelector('#site-footer');

function pagePath(url) {
  return new URL(url).pathname.replace(/\/index\.html$/, '/');
}

header.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.getAttribute('aria-current') !== 'page' || pagePath(link.href) !== pagePath(location.href)) return;

  const section = main.firstElementChild;
  if (!link.closest('nav')) {
    if (link.hash || !section?.id) return;
    event.preventDefault();
    location.hash = section.id;
    return;
  }

  event.preventDefault();
  if (mobileMenu.contains(link)) mobileMenu.open = false;
  main.focus({ preventScroll: true });
  section?.scrollIntoView();
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted || !mobileMenu.open) return;
  mobileMenu.open = false;
  if (mobileMenu.contains(document.activeElement)) {
    mobileMenu.querySelector('summary').focus({ preventScroll: true });
  }
});

mobileMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mobileMenu.open) return;
  mobileMenu.open = false;
  mobileMenu.querySelector('summary').focus();
});

const siteRoot = new URL('../../', import.meta.url);
const routes = new Set(JSON.parse(document.querySelector('#site-routes').textContent)
  .map((route) => new URL(route, siteRoot).pathname));
const styles = new Map([...document.querySelectorAll('link[data-page-style]')]
  .map((link) => [link.href, { link, loaded: Promise.resolve() }]));
let mountedPath = pagePath(location.href);
let pageScope = new AbortController();

function moduleInitializers(page, url) {
  return Promise.all([...page.querySelectorAll('script[data-page-module]')].map(async (script) => {
    const source = new URL(script.getAttribute('src'), url);
    if (!source.href.startsWith(new URL('assets/js/', siteRoot).href)) throw new Error('Invalid page module');
    const { init } = await import(source.href);
    return init;
  }));
}

function loadStyle(url) {
  if (styles.has(url)) return styles.get(url).loaded;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.media = 'not all';
  link.href = url;
  const loaded = new Promise((resolve, reject) => {
    link.onload = resolve;
    link.onerror = () => {
      styles.delete(url);
      link.remove();
      reject(new Error('Could not load page stylesheet'));
    };
  });
  styles.set(url, { link, loaded });
  document.head.append(link);
  return loaded;
}

function initPage(initializers, initial) {
  const signal = pageScope.signal;
  const legacyLinks = document.querySelector('#legacy-links');
  if (legacyLinks) {
    const destinations = JSON.parse(legacyLinks.textContent);
    const redirect = () => {
      if (pagePath(location.href) !== mountedPath) return;
      const anchor = location.hash.slice(1);
      if (!Object.hasOwn(destinations, anchor)) return;
      const destination = new URL(destinations[anchor], location.href);
      destination.search = location.search;
      location.replace(destination);
    };
    redirect();
    window.addEventListener('hashchange', redirect, { signal });
  }

  for (const container of main.querySelectorAll('[data-warning-dismiss]')) {
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'warning-card-dismiss';
    dismiss.textContent = copy.acknowledge;
    dismiss.addEventListener('click', () => {
      container.closest('.warning-card').hidden = true;
      main.focus({ preventScroll: true });
    });
    container.append(dismiss);
  }

  initPlaceholders();
  initMyAnswers({ signal });
  for (const init of initializers) init({ initial, signal });
}

initBadge();
const initialPage = pageScope;
const initializers = moduleInitializers(document, location.href);

if (window.navigation && typeof window.NavigateEvent?.prototype.intercept === 'function' && /^https?:$/.test(location.protocol)) {
  // Resolve the shared shell URLs once so they keep pointing to the same assets and routes.
  const headerLinks = [...header.querySelectorAll('a[href]')];
  for (const link of headerLinks) link.href = new URL(pagePath(link.href), location.origin);
  for (const image of header.querySelectorAll('img[src]')) image.src = image.src;
  for (const link of document.head.querySelectorAll('link[href]')) link.href = link.href;
  // The address bar can advance during a fetch. Keep relative links tied to the visible page.
  const base = document.createElement('base');
  base.href = location.href;
  document.head.prepend(base);
  const pageMetadata = [...document.head.querySelectorAll('meta[property], meta[name="description"]')]
    .map((meta) => ({
      meta,
      selector: meta.hasAttribute('property')
        ? `meta[property="${meta.getAttribute('property')}"]`
        : 'meta[name="description"]',
    }));

  navigation.addEventListener('navigate', (event) => {
    if (!event.canIntercept || event.downloadRequest !== null || event.formData || event.navigationType === 'reload') return;
    if (event.navigationType === 'traverse' && !event.destination.sameDocument) return;
    const url = new URL(event.destination.url);
    const path = pagePath(url);
    if (url.origin !== location.origin || !routes.has(path)) return;
    if (path === mountedPath && path === pagePath(location.href)) return;

    event.intercept({
      focusReset: 'manual',
      async handler() {
        try {
          const response = await fetch(url, { signal: event.signal });
          if (!response.ok || response.redirected) throw new Error('Could not load page');
          const page = new DOMParser().parseFromString(await response.text(), 'text/html');
          const nextMain = page.querySelector('#main');
          const nextFooter = page.querySelector('#site-footer');
          if (!nextMain || !nextFooter) throw new Error('Incomplete page');
          const nextStyles = new Set([...page.querySelectorAll('link[data-page-style]')]
            .map((link) => new URL(link.getAttribute('href'), url).href));
          const [initializers] = await Promise.all([
            moduleInitializers(page, url),
            ...[...nextStyles].map(loadStyle),
          ]);
          if (event.signal.aborted) return;

          pageScope.abort();
          pageScope = new AbortController();
          base.href = url.href;
          for (const [href, { link }] of styles) link.media = nextStyles.has(href) ? '' : 'not all';
          main.replaceWith(nextMain);
          main = nextMain;
          footer.replaceWith(nextFooter);
          footer = nextFooter;
          document.querySelector('#legacy-links')?.remove();
          const legacyLinks = page.querySelector('#legacy-links');
          if (legacyLinks) document.body.append(legacyLinks);
          document.title = page.title;
          for (const { meta, selector } of pageMetadata) meta.content = page.head.querySelector(selector)?.content ?? '';
          for (const link of headerLinks) {
            const current = link.pathname === path;
            if (current === link.hasAttribute('aria-current')) continue;
            if (current) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
          }
          mountedPath = path;
          if (mobileMenu.open) mobileMenu.open = false;
          main.focus({ preventScroll: true });
          initPage(initializers, false);
          if (!event.signal.aborted) event.scroll();
        } catch (error) {
          if (event.signal.aborted) return;
          console.error(error);
          location.reload();
        }
      },
    });
  });
}

const initialModules = await initializers;
if (!initialPage.signal.aborted) initPage(initialModules, true);
