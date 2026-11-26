'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function Providers({ children }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(null), [me, setMe] = useState(null);
 const [cart, setCart] = useState({}), [favs, setFavs] = useState([]), [theme, setTheme] = useState('emerald');
  const [toast, setToast] = useState(''), [cartOpen, setCartOpen] = useState(false), [authOpen, setAuthOpen] = useState(false);

useEffect(() => { setToken(load('token', null)); setCart(load('cart', {})); setFavs(load('favs', [])); setTheme(load('theme', 'aurora'));setReady(true); }, []);
 useEffect(() => {
  if (ready) {
    document.documentElement.dataset.theme = theme;
    save('theme', theme);
  }
}, [theme, ready]);
  useEffect(() => { if (ready) save('cart', cart); }, [cart, ready]);
  useEffect(() => { if (ready) save('favs', favs); }, [favs, ready]);
  useEffect(() => {
    if (!ready) return;
    save('token', token);
    if (!token) return setMe(null);
    api('me/', { token }).then(setMe).catch(() => { setToken(null); setMe(null); });
  }, [token, ready]);

  const notify = m => { setToast(m); setTimeout(() => setToast(''), 2200); };
  const addToCart = p => {
    const q = cart[p.id]?.qty || 0;
    if (q >= p.stock) return notify('بیشتر از موجودی نمی‌شود.');
    setCart({ ...cart, [p.id]: { id: p.id, name: p.name, price: p.price, stock: p.stock, qty: q + 1 } });
    notify('به سبد اضافه شد.');
  };
  const changeQty = (id, d) => {
    const it = cart[id], n = it.qty + d, c = { ...cart };
    if (n < 1) delete c[id]; else if (n <= it.stock) c[id] = { ...it, qty: n };
    setCart(c);
  };
  const toggleFav = id => setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);

  return <Ctx.Provider value={{ token, setToken, me, cart, setCart, favs, theme, setTheme, toast, notify, cartOpen, setCartOpen,
    authOpen, openAuth: () => setAuthOpen(true), closeAuth: () => setAuthOpen(false), authOpenState: authOpen, addToCart, changeQty, toggleFav }}>{children}</Ctx.Provider>;
}
