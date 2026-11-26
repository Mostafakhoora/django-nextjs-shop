// پروکسی به Django: بدون نیاز به CORS، و اسلش انتهایی را خودش اضافه می‌کند
const API = process.env.API_URL || 'http://127.0.0.1:8000';
export const dynamic = 'force-dynamic';

async function handler(req, { params }) {
  const url = `${API}/api/${params.path.join('/')}/${new URL(req.url).search}`;
  const headers = {};
  const ct = req.headers.get('content-type'), auth = req.headers.get('authorization');
  if (ct) headers['content-type'] = ct;
  if (auth) headers.authorization = auth;
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text();
  const r = await fetch(url, { method: req.method, headers, body, cache: 'no-store' });
  return new Response(await r.text(), { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}
export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
