'use client';
import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import Link from 'next/link';
import { useApp } from '../components/Providers';
import { api, errText } from '../lib/api';

export default function Home() {
  const { favs, notify } = useApp();
  const [products, setProducts] = useState(null), [cats, setCats] = useState([]);
  const [cat, setCat] = useState(''), [q, setQ] = useState(''), [sort, setSort] = useState('new'), [favOnly, setFavOnly] = useState(false);

  const load = async () => {
    setProducts(null);
    const p = new URLSearchParams({ sort });
    if (cat) p.set('category', cat);
    if (q.trim()) p.set('q', q.trim());
    try { setProducts(await api('products/?' + p)); } catch (e) { setProducts([]); notify(errText(e)); }
  };
  useEffect(() => { api('categories/').then(setCats).catch(() => {}); }, []);
  useEffect(() => { load(); }, [cat, sort]);

  const list = products && (favOnly ? products.filter(p => favs.includes(p.id)) : products);
  return (
    <>
      <section className="wrap hero">
        <h1>خرید مطمئن،<br />با نظر خریداران واقعی</h1>
        <p>امتیاز و تجربه‌ی دیگران را ببین، بعد انتخاب کن.</p>
        <form className="search glass" onSubmit={e => { e.preventDefault(); load(); }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="دنبال چی می‌گردی؟" aria-label="جست‌وجو" />
          <button className="btn">جست‌وجو</button>
        </form>
        <div className="perks"><span>✓ ضمانت اصالت کالا</span><span>✓ ارسال سریع</span><span>✓ پشتیبانی هر روز هفته</span></div>
      </section>
      <nav className="wrap" aria-label="دسترسی سریع" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 16, paddingBottom: 8 }}>
        <Link className="chip" href="#products">مشاهده محصولات</Link>
        <Link className="chip" href="/orders">سفارش‌های من</Link>
      </nav>
      <main className="wrap" id="products">
        <div className="bar glass">
          <div className="chips" role="group" aria-label="دسته‌بندی">
            {[{ id: '', name: 'همه' }, ...cats].map(c => <button key={c.id} className="chip" aria-pressed={cat === String(c.id)} onClick={() => setCat(String(c.id))}>{c.name}</button>)}
          </div>
          <button className="chip" aria-pressed={favOnly} onClick={() => setFavOnly(!favOnly)}>♥ علاقه‌مندی‌ها</button>
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="مرتب‌سازی">
            <option value="new">جدیدترین</option><option value="rating">بیشترین امتیاز</option>
            <option value="price">ارزان‌ترین</option><option value="-price">گران‌ترین</option>
          </select>
        </div>
        <div className="grid">
          {list ? list.map(p => <ProductCard key={p.id} p={p} />) : Array.from({ length: 4 }, (_, i) => <div key={i} className="skel" />)}
        </div>
        {list && !list.length && <p className="muted center-t">محصولی پیدا نشد. عبارت دیگری را جست‌وجو کنید یا فیلترها را بردارید.</p>}
      </main>
    </>
  );
}
