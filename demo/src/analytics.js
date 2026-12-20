// Lightweight event tracking for prototype tests with sellers.
// Events are kept in localStorage so a test session survives a page reload,
// and can be exported as JSON from the test panel.

const KEY = 'tobsar_events';
const listeners = new Set();

export function getEvents() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function track(name, props = {}) {
  const events = [...getEvents(), { t: Date.now(), name, ...props }];
  localStorage.setItem(KEY, JSON.stringify(events));
  listeners.forEach((fn) => fn(events));
  if (import.meta.env.DEV) console.debug('[track]', name, props);
}

export function clearEvents() {
  localStorage.removeItem(KEY);
  listeners.forEach((fn) => fn([]));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function exportEvents() {
  const blob = new Blob([JSON.stringify(getEvents(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `tobsar-onboarding-test-${new Date().toISOString().slice(0, 16).replace(':', '')}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
