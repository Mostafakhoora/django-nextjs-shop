'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Stars from './Stars';
import Thumb from './Thumb';
import { useApp } from './Providers';
import { api, errText, fa } from '../lib/api';

export default function ProductView({ product: p }) {
  const { token, addToCart, notify, openAuth } = useApp();
  const [reviews, setReviews] = useState(null), [rating, setRating] = useState(0), [text, setText] = useState(''), [err, setErr] = useState('');
  const load = () => api(`products/${p.id}/reviews/`).then(setReviews).catch(() => setReviews([]));
  useEffect(() => { load(); }, [p.id]);

  const avg = reviews && reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : p.avg_rating || 0;
  const count = reviews ? reviews.length : p.review_count;

  const send = async () => {
    setErr('');
    if (!token) return openAuth();
    if (!rating) return setErr('ابتدا امتیاز بدهید.');
    try {
      await api(`products/${p.id}/reviews/`, { method: 'POST', token, body: { rating, comment: text } });
      notify('نظر شما ثبت شد.'); setText(''); load();
    } catch (e) { setErr(errText(e)); }
  };

  return (
    <main className="wrap" style={{ paddingTop: 30 }}>
      <Link href="/" className="muted">← بازگشت به فروشگاه</Link>
      <div className="pd glass">
        <Thumb p={p} />
        <div>
          <span className="muted">{p.category_name}</span>
          <h1 style={{ margin: '0 0 6px' }}>{p.name}</h1>
          <div><Stars value={avg} /> <span className="muted">{fa(avg.toFixed(1))} · {fa(count)} نظر</span></div>
          <p>{p.description}</p>
          <div className="foot"><span className="price big">{fa(p.price)} <small className="muted">تومان</small></span>
            <button className="btn" disabled={p.stock < 1} onClick={() => addToCart(p)}>{p.stock < 1 ? 'ناموجود' : 'افزودن به سبد'}</button></div>
          {p.stock > 0 && p.stock < 5 && <p className="err">فقط {fa(p.stock)} عدد در انبار مانده.</p>}
        </div>
      </div>

      <section className="glass pd2">
        <h2 style={{ marginTop: 0 }}>نظرات خریداران</h2>
        {!reviews ? <p className="muted">در حال بارگذاری…</p> : !reviews.length ? <p className="muted">هنوز نظری ثبت نشده. اولین نفر باشید.</p>
          : reviews.map(r => (
            <div className="rev" key={r.id}><strong>{r.user_name}</strong> <Stars value={r.rating} />
              <span className="muted"> {new Date(r.created).toLocaleDateString('fa-IR')}</span><div>{r.comment}</div></div>))}
        <h3>نظر خودتان را بنویسید</h3>
        <div className="pick" role="radiogroup" aria-label="امتیاز">
          {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${fa(n)} ستاره`}>★</button>)}
        </div>
        <textarea rows={3} value={text} onChange={e => setText(e.target.value)} placeholder="تجربه‌تان را بنویسید (اختیاری)" />
        <div className="err">{err}</div>
        <button className="btn" onClick={send}>ثبت نظر</button>
      </section>
    </main>
  );
}
