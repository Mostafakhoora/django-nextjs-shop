import { notFound } from 'next/navigation';
import ProductView from '../../../components/ProductView';
import { img } from '../../../lib/api';

const API = process.env.API_URL || 'http://127.0.0.1:8000';
export const dynamic = 'force-dynamic';

async function getProduct(id) {
  try {
    const r = await fetch(`${API}/api/products/${id}/`, { cache: 'no-store' });
    return r.ok ? r.json() : null;
  } catch { return null; }
}
export async function generateMetadata({ params }) {
  const p = await getProduct(params.id);
  return { title: p ? `${p.name} | فروشگاه من` : 'محصول پیدا نشد', description: p?.description };
}
export default async function ProductPage({ params }) {
  const p = await getProduct(params.id);
  if (!p) notFound();
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: img(p.image_url) || undefined,
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'IRR', availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
    ...(p.review_count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.avg_rating, reviewCount: p.review_count } } : {}) };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <ProductView product={p} />
  </>);
}
