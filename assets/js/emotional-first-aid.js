export function init({ initial, signal }) {
  const entry = document.querySelector('#quick-support');
  const start = entry.querySelector('.first-aid-start');
  const panel = entry.querySelector('.first-aid-panel');
  const steps = [...panel.querySelectorAll('.first-aid-step')];
  const toolbar = panel.querySelector('.first-aid-toolbar');
  const progress = panel.querySelector('.first-aid-progress');
  const count = panel.querySelector('.first-aid-count');
  const pace = panel.querySelector('.first-aid-pace');
  const controls = panel.querySelector('.first-aid-controls');
  const back = panel.querySelector('.first-aid-back');
  const next = panel.querySelector('.first-aid-next');
  const close = panel.querySelector('.first-aid-close');
  const restart = panel.querySelector('.first-aid-restart');
  const continueLink = panel.querySelector('.first-aid-continue');
  const destination = document.querySelector('#personal-guide-steps');

  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const dialog = document.createElement('dialog');
    dialog.className = 'first-aid-dialog';
    dialog.setAttribute('aria-labelledby', 'first-aid-title');
    entry.append(dialog);
    dialog.append(panel);

    let current = 0;
    let continuing = false;

    function showStep(index) {
      current = index;
      const first = index === 0;
      const final = index === steps.length - 1;
      steps.forEach((step, position) => { step.inert = position !== index; });
      [...progress.children].forEach((segment, position) => {
        segment.classList.toggle('is-reached', position <= index);
      });
      count.textContent = `${index + 1} / ${steps.length}`;
      back.hidden = first;
      next.hidden = final;
      pace.inert = final;
      controls.classList.toggle('is-first-step', first);
      if (first) next.after(close);
      else back.after(close);
      dialog.scrollTop = 0;
      steps[index].querySelector('h3').focus();
    }

    function open() {
      if (dialog.open) return;
      continuing = false;
      dialog.showModal();
      showStep(current);
    }

    start.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    back.addEventListener('click', () => showStep(current - 1));
    next.addEventListener('click', () => showStep(current + 1));
    restart.addEventListener('click', () => showStep(0));
    continueLink.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      continuing = true;
      current = 0;
      dialog.close();
      destination.focus({ preventScroll: true });
    });
    dialog.addEventListener('close', () => {
      if (!continuing) start.focus({ preventScroll: true });
    });

    function openFromHash() {
      if (location.hash !== '#quick-support') return;
      entry.open = true;
      open();
    }

    for (const control of [start, toolbar, progress, controls, pace, restart, panel.querySelector('.first-aid-breath')]) {
      control.hidden = false;
    }
    window.addEventListener('hashchange', openFromHash, { signal });
    // Let the browser finish the initial fragment navigation before moving focus into the dialog.
    const openAfterScroll = () => requestAnimationFrame(() => {
      if (!signal.aborted) openFromHash();
    });
    if (initial && document.readyState !== 'complete') {
      window.addEventListener('load', openAfterScroll, { once: true, signal });
    } else openAfterScroll();
  }
}
