const root = document.documentElement;
const picker = document.querySelector('.theme-picker');
const trigger = picker.querySelector('summary');
const menu = picker.querySelector('.theme-menu');
const options = [...menu.querySelectorAll('button[data-theme-option]')];
const storageKey = 'feltekenyseg-theme';
let appliedTheme;
let themeChangeFrame;

function applyTheme(theme) {
  appliedTheme = options.find((option) => option.dataset.themeOption === theme) ?? options[0];
  previewTheme();
  for (const option of options) {
    option.setAttribute('aria-pressed', String(option === appliedTheme));
  }
}

function previewTheme(option = appliedTheme) {
  const theme = option.dataset.themeOption;
  if ((root.dataset.theme ?? options[0].dataset.themeOption) === theme) return;

  // Keep the entire palette in sync for the first paint after a theme change.
  root.classList.add('theme-changing');
  root.dataset.theme = theme;
  cancelAnimationFrame(themeChangeFrame);
  themeChangeFrame = requestAnimationFrame(() => {
    themeChangeFrame = requestAnimationFrame(() => root.classList.remove('theme-changing'));
  });
}

function closePicker() {
  picker.open = false;
  previewTheme();
}

applyTheme(root.dataset.theme);

picker.addEventListener('focusin', (event) => {
  previewTheme(options.find((option) => option === event.target));
});

menu.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') return;
  const option = event.target.closest('button[data-theme-option]');
  if (option) previewTheme(option);
});

menu.addEventListener('pointerleave', () => {
  previewTheme(options.find((option) => option === document.activeElement));
});

menu.addEventListener('click', (event) => {
  const option = event.target.closest('button[data-theme-option]');
  if (!option) return;
  applyTheme(option.dataset.themeOption);
  try {
    localStorage.setItem(storageKey, option.dataset.themeOption);
  } catch {
    // The theme can still be changed on this page when storage is unavailable.
  }
  closePicker();
  trigger.focus();
});

picker.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !picker.open) return;
  event.preventDefault();
  closePicker();
  trigger.focus();
});

picker.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !picker.contains(event.relatedTarget)) closePicker();
});

picker.addEventListener('toggle', () => {
  if (!picker.open) previewTheme();
});

document.addEventListener('click', (event) => {
  if (picker.open && !picker.contains(event.target)) closePicker();
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  try {
    applyTheme(localStorage.getItem(storageKey));
  } catch {
    // Keep the applied theme if storage is unavailable.
  }
  closePicker();
});

window.addEventListener('storage', (event) => {
  if ((event.key === storageKey || event.key === null) && event.storageArea === localStorage) {
    applyTheme(event.newValue);
  }
});
