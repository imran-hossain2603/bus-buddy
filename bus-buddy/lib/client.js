export async function api(url, opts = {}) {
  const res = await fetch(url, {
    cache: 'no-store',
    ...opts,
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

const EMPTY = { name: '', regNo: '' };
export function getUser() {
  try { return JSON.parse(localStorage.getItem('bb_user')) || EMPTY; } catch { return EMPTY; }
}
export function saveUser(u) {
  try { localStorage.setItem('bb_user', JSON.stringify(u)); } catch {}
}

export const todayStr = () => new Date().toLocaleDateString('en-CA');
export const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };

export function statusOf(n) {
  if (!n) return { label: 'On time', cls: 'ok' };
  if (n.type === 'cancelled') return { label: 'Cancelled', cls: 'bad' };
  return { label: `Delayed ${n.minutes} min`, cls: 'warn' };
}
