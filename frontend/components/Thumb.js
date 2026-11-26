import { img } from '../lib/api';
const EMOJI = { 'لوازم جانبی': '🎧', 'لوازم خانه': '🏠', 'کتاب و لوازم‌التحریر': '📚' };
export default function Thumb({ p }) {
  return (
    <div className="thumb" style={{ '--h': (p.id * 47) % 360 }}>
      {p.image_url ? <img src={img(p.image_url)} alt={p.name} loading="lazy" /> : <span>{EMOJI[p.category_name] || '🛍️'}</span>}
    </div>
  );
}
