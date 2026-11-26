'use client';
import Link from 'next/link';
import Stars from './Stars';
import Thumb from './Thumb';
import { useApp } from './Providers';
import { fa } from '../lib/api';

export default function ProductCard({ p }) {
  const { favs, toggleFav, addToCart } = useApp();
  return (
    <article className="card glass">
      <button className="heart" onClick={() => toggleFav(p.id)} aria-label="علاقه‌مندی">{favs.includes(p.id) ? '♥' : '♡'}</button>
      {p.stock > 0 && p.stock < 5 && <span className="tag">فقط {fa(p.stock)} عدد</span>}
      <Link href={`/products/${p.id}`}><Thumb p={p} /></Link>
      <div className="cbody">
        <span className="muted">{p.category_name}</span>
        <Link href={`/products/${p.id}`}><h3>{p.name}</h3></Link>
        <div><Stars value={p.avg_rating || 0} /> <span className="muted">({fa(p.review_count)} نظر)</span></div>
        <div className="foot">
          <span className="price">{fa(p.price)} <small className="muted">تومان</small></span>
          <button className="btn sm" disabled={p.stock < 1} onClick={() => addToCart(p)}>{p.stock < 1 ? 'ناموجود' : 'افزودن'}</button>
        </div>
      </div>
    </article>
  );
}
