export function loadJson(key, fallback) {
  const stored = localStorage.getItem(key);
  if (!stored) return fallback;

  try {
    return JSON.parse(stored);
  } catch {
    return fallback;
  }
}

export function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadText(key) {
  return localStorage.getItem(key);
}

export function saveText(key, value) {
  localStorage.setItem(key, value);
}
