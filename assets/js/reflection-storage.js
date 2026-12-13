// Keep the original storage namespace so saved answers survive the repository rename.
const prefix = 'poliamoria:reading:';
const resetKey = 'poliamoria:answers-reset';

export function load(key) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}

export function save(key, value) {
  try {
    if (value) localStorage.setItem(prefix + key, value);
    else localStorage.removeItem(prefix + key);
    return true;
  } catch {
    return false;
  }
}

export function collect(card, route, questions) {
  return save('collected:' + card, JSON.stringify({ card, route, questions }));
}

export function saveExercise(card, title, questions) {
  return save('exercise:' + card, JSON.stringify({ title, questions }));
}

export function editAnswer({ card, route, id, question, title }, value) {
  if (route !== 'exercises') return save(card + ':answer:' + id, value);
  const record = JSON.parse(load('exercise:' + card) ?? 'null');
  const questions = (record?.questions ?? []).filter((entry) => entry.id !== id);
  if (value) questions.push({ id, question: question ?? record?.questions.find((entry) => entry.id === id)?.question, answer: value });
  return saveExercise(card, record?.title ?? title, questions);
}

export function getAnswers() {
  const answers = [];
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix + 'exercise:')) {
        const card = key.slice((prefix + 'exercise:').length);
        if (!/^[a-z0-9-]+$/.test(card)) continue;
        const { title, questions } = JSON.parse(localStorage.getItem(key));
        for (const { id, question, answer } of questions) {
          if (answer.trim()) answers.push({ card, route: 'exercises', title, id, question, answer });
        }
        continue;
      }
      if (!key.startsWith(prefix + 'collected:')) continue;
      const { card, route, questions } = JSON.parse(localStorage.getItem(key));
      if (!/^[a-z0-9-]+$/.test(card) || !/^[a-z0-9-]+$/.test(route) || !Array.isArray(questions)) continue;
      for (const { id, question } of questions) {
        const answer = load(card + ':answer:' + id);
        if (answer?.trim()) answers.push({ card, route, id, question, answer });
      }
    }
  } catch {
    // The collection is unavailable when browser storage is blocked.
  }
  return answers;
}

export function clearAnswerCard({ card, route }) {
  if (route === 'exercises') return save('exercise:' + card, '');
  try {
    const keys = Object.keys(localStorage).filter((key) => key.startsWith(prefix + card + ':answer:'));
    for (const key of keys) localStorage.removeItem(key);
    return save('collected:' + card, '') && save(card + ':review', '');
  } catch {
    return false;
  }
}

export function clearAnswers() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) localStorage.removeItem(key);
    }
    localStorage.setItem(resetKey, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

export function observeAnswers(update, reset, signal) {
  let lastReset = loadReset();
  function checkReset() {
    const currentReset = loadReset();
    if (currentReset !== lastReset) reset?.();
    lastReset = currentReset;
  }
  window.addEventListener('reflection-answers-change', () => {
    checkReset();
    update();
  }, { signal });
  window.addEventListener('pageshow', () => {
    checkReset();
    update();
  }, { signal });
  window.addEventListener('storage', ({ key }) => {
    if (key === null || key === resetKey) checkReset();
    if (key === null || key === resetKey || key.startsWith(prefix)) update();
  }, { signal });
}

function loadReset() {
  try {
    return localStorage.getItem(resetKey);
  } catch {
    return null;
  }
}

export function notifyAnswers() {
  window.dispatchEvent(new Event('reflection-answers-change'));
}
