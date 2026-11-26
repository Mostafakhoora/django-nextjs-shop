'use client';
import { useEffect, useState } from 'react';
import { useApp } from '../../components/Providers';
import { api, errText, fa } from '../../lib/api';

const STATUS = { pending: 'در انتظار پردازش', shipped: 'ارسال شده', canceled: 'لغو شده' };

export default function Orders() {
  const { token, openAuth } = useApp();
  const [orders, setOrders] = useState(null), [err, setErr] = useState('');
  useEffect(() => {
    if (token) api('orders/', { token }).then(setOrders).catch(e => setErr(errText(e)));
  }, [token]);
  return (
    <main className="wrap" style={{ paddingTop: 30 }}>
      <h1>سفارش‌های من</h1>
      {!token ? <p className="muted">برای دیدن سفارش‌ها ابتدا <button className="btn sm" onClick={openAuth}>وارد شوید</button></p>
        : err ? <p className="err">{err}</p>
        : !orders ? <p className="muted">در حال بارگذاری…</p>
        : !orders.length ? <p className="muted">هنوز سفارشی ثبت نکرده‌اید.</p>
        : <div className="grid">{orders.map(o => (
          <div className="card glass cbody" key={o.id}>
            <strong>سفارش {fa(o.id)} · {STATUS[o.status] || o.status}</strong>
            <span className="muted">{new Date(o.created).toLocaleString('fa-IR')}</span>
            <div>{o.items.map(i => `${i.product_name} × ${fa(i.quantity)}`).join('، ')}</div>
            <span className="price">{fa(o.total)} تومان</span>
          </div>))}</div>}
    </main>
  );
}
