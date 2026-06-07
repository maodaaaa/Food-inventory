const DAY_MS = 86400000;

export function toDateInput(date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().slice(0, 10);
}

export function defaultExpiryDate(daysFromToday = 3) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toDateInput(date);
}

export function daysUntil(dateString) {
  const today = new Date();
  const target = new Date(`${dateString}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / DAY_MS);
}

export function formatDate(dateString) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    weekday: "short"
  }).format(new Date(`${dateString}T00:00:00`));
}
