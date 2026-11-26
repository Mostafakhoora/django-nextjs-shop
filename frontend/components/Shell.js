'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from './Providers';
import { api, errText, fa } from '../lib/api';

const THEMES = [['aurora', 'شفق', '#6a4cff'], ['sakura', 'شکوفه', '#ff9ec0'], ['ocean', 'اقیانوس', '#5cc8ff']];

export default function Shell({ children }) {
  const A = useApp();
  const [reg, setReg] = useState(false), [err, setErr] = useState(''), [cerr, setCerr] = useState('');
  const items = Object.values(A.cart), total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

  const submit = async e => {
    e.preventDefault(); setErr('');
    try {
      const r = await api(reg ? 'register/' : 'login/', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      A.setToken(r.token); A.closeAuth(); e.target.reset(); A.notify(reg ? 'حساب ساخته شد.' : 'وارد شدید.');
    } catch (x) { setErr(errText(x)); }
  };
  const checkout = async () => {
    setCerr('');
    if (!A.token) { A.setCartOpen(false); return A.openAuth(); }
    try {
      await api('orders/', { method: 'POST', token: A.token, body: { items: items.map(i => ({ product: i.id, quantity: i.qty })) } });
      A.setCart({}); A.setCartOpen(false); A.notify('سفارش ثبت شد.');
    } catch (x) { setCerr(errText(x)); }
  };

  return (
    <>
      <div className="bg" aria-hidden="true"><i /><i /><i /></div>
      <header className="glass nav"><div className="wrap navin">
        <Link href="/" className="logo">فروشگاه من</Link>
        <div className="themes" role="group" aria-label="تم">
          {THEMES.map(([k, n, c]) => <button key={k} title={n} aria-label={`تم ${n}`} aria-pressed={A.theme === k} onClick={() => A.setTheme(k)} style={{ background: c }} />)}
        </div>
        {A.me?.is_staff && <a className="btn line sm" href={`${apiUrl}/panel/`}>پنل مدیریت</a>}
        {A.token && <Link className="btn line sm" href="/orders">سفارش‌ها</Link>}
        <button className="btn line sm" onClick={() => A.token ? (A.setToken(null), A.notify('خارج شدید.')) : A.openAuth()}>{A.token ? 'خروج' : 'ورود / ثبت‌نام'}</button>
        <button className="btn sm" onClick={() => A.setCartOpen(true)}>سبد خرید ({fa(items.reduce((s, i) => s + i.qty, 0))})</button>
      </div></header>

      {children}
      <footer className="wrap foot2 muted">
        <nav aria-label="دسترسی سریع" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 10 }}>
          <Link href="/">صفحه اصلی و محصولات</Link>
          <Link href="/orders">سفارش‌های من</Link>
          {A.me?.is_staff && <a href={`${apiUrl}/panel/`}>پنل مدیریت</a>}
        </nav>
        © فروشگاه من · ساخته‌شده با Next.js و Django
      </footer>

      {A.cartOpen && <div className="veil" onClick={() => A.setCartOpen(false)} />}
      <aside className={`drawer glass ${A.cartOpen ? 'open' : ''}`} aria-label="سبد خرید">
        <div className="row"><strong>سبد خرید</strong><button className="btn line sm" onClick={() => A.setCartOpen(false)}>بستن</button></div>
        {items.length ? items.map(i => (
          <div className="row" key={i.id}><div>{i.name}<div className="muted">{fa(i.price)} تومان</div></div>
            <div className="qty"><button onClick={() => A.changeQty(i.id, 1)} aria-label="افزایش">+</button> {fa(i.qty)} <button onClick={() => A.changeQty(i.id, -1)} aria-label="کاهش">−</button></div></div>
        )) : <p className="muted">سبد خرید خالی است. از فهرست محصولات چیزی اضافه کنید.</p>}
        <div className="row"><span>جمع کل</span><strong>{fa(total)} تومان</strong></div>
        <button className="btn" disabled={!items.length} onClick={checkout}>ثبت سفارش</button>
        <div className="err">{cerr}</div>
      </aside>

      {A.authOpenState && (
        <div className="veil center" onClick={A.closeAuth}>
          <form className="modal glass" onClick={e => e.stopPropagation()} onSubmit={submit} role="dialog" aria-label="ورود">
            <h3 style={{ margin: 0 }}>{reg ? 'ثبت‌نام' : 'ورود'}</h3>
            <label>نام کاربری<input name="username" required autoComplete="username" /></label>
            <label>رمز عبور (حداقل ۶ کاراکتر)<input name="password" type="password" minLength={6} required autoComplete="current-password" /></label>
            <div className="err">{err}</div>
            <div className="gap"><button className="btn">{reg ? 'ساخت حساب' : 'ورود'}</button>
              <button type="button" className="btn line" onClick={() => setReg(!reg)}>{reg ? 'حساب دارم' : 'حساب ندارم'}</button></div>
          </form>
        </div>
      )}
      <div className={`toast ${A.toast ? 'show' : ''}`} role="status">{A.toast}</div>
    </>
  );
}
