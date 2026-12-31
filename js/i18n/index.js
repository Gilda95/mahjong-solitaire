import strings from './it.js';

export function t(key, params = {}) {
  return (strings[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => params[name]);
}
