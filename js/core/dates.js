// Giorni come testo AAAA-MM-GG nel fuso del dispositivo. I calcoli usano UTC
// per non risentire dell'ora legale.

const DAY = 86400000;
const utc = (key) => Date.parse(`${key}T00:00:00Z`);
const pad = (n) => String(n).padStart(2, '0');

export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const addDays = (key, days) => new Date(utc(key) + days * DAY).toISOString().slice(0, 10);

/** 0 = lunedì ... 6 = domenica */
export const weekday = (key) => (new Date(utc(key)).getUTCDay() + 6) % 7;

export const isDateKey = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text)
  && !Number.isNaN(utc(text)) && addDays(text, 0) === text;

export const formatDate = (key, options = { day: 'numeric', month: 'long' }) => (
  new Intl.DateTimeFormat('it-IT', { ...options, timeZone: 'UTC' }).format(utc(key)));
