export function init({ signal }) {
  const tablist = document.querySelector('.exercise-tabs');
  const heading = document.querySelector('#exercises > h1');
  const tabs = [...tablist.querySelectorAll('button')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const panelHeadings = panels.map((panel) => panel.querySelector(':scope > h2'));

  tablist.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    const panelHeading = panelHeadings[index];
    if (panelHeading) panelHeading.hidden = true;
    tab.addEventListener('click', () => {
      activate(index);
      history.replaceState(history.state, '', '#' + panels[index].id);
    });
  });

  function activate(index) {
    heading.textContent = panelHeadings[index]?.textContent ?? tabs[index].textContent;
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
  }

  function syncHash() {
    const fragment = location.hash.slice(1);
    const target = fragment ? document.getElementById(fragment) : null;
    const index = panels.findIndex((panel) => panel.contains(target));
    activate(index < 0 ? 0 : index);
    if (index >= 0) {
      if (target instanceof HTMLDetailsElement) target.open = true;
      const destination = target === panels[index] ? heading : target;
      requestAnimationFrame(() => destination.scrollIntoView());
    }
  }

  tablist.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(event.target);
    const last = tabs.length - 1;
    const destinations = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
    };
    if (current < 0 || !Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = tabs[destinations[event.key]];
    next.click();
    next.focus();
  });

  window.addEventListener('hashchange', syncHash, { signal });
  syncHash();
  tablist.hidden = false;
}
