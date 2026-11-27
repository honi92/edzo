export default function Marquee({ items, reverse = false }) {
  const row = [...items, ...items]
  return (
    <div className={`marquee ${reverse ? 'reverse' : ''}`}>
      <div className="marquee-track">
        {row.map((t, i) => (
          <span key={i} className="marquee-item">
            {t}
            <span className="marquee-star">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
