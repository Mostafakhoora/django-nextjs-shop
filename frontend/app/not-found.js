import Link from 'next/link';
export default function NotFound() {
  return <main className="wrap center-t" style={{ padding: '80px 0' }}><h1>صفحه پیدا نشد</h1><Link className="btn" href="/">بازگشت به فروشگاه</Link></main>;
}
