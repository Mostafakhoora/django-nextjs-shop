export default function Stars({ value = 0 }) {
  return <span className="stars" style={{ '--p': `${(value / 5) * 100}%` }} role="img" aria-label={`امتیاز ${value.toFixed(1)} از ۵`}>★★★★★</span>;
}
