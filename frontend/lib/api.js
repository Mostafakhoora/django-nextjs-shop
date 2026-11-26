export const fa = n => Number(n || 0).toLocaleString('fa-IR');
export const img = u => (u || '').replace(/^https?:\/\/[^/]+/, '');
export const errText = e => !e ? 'خطای ناشناخته' : e.detail || Object.values(e).flat().map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ');
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Token ' + token;
  const res = await fetch('/api/' + path.replace(/\/(\?|$)/, '$1'), { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw data || { detail: 'خطا در ارتباط با سرور' };
  return data;
}
