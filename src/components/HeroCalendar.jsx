import { motion } from 'motion/react'

// Neon naptár-illusztráció a Foglalás oldal fejlécébe (díszítés, ezért aria-hidden).
const DAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V']
const FIRST_COL = 1 // a hónap 1-je kedd
const BOOKED = 18 // kiemelt, lefoglalt nap
const AVAILABLE = [5, 8, 12, 15, 22, 26, 29] // pötty: van szabad óra

export default function HeroCalendar() {
  const cells = Array.from({ length: 31 }, (_, i) => {
    const n = i + 1
    const idx = i + FIRST_COL
    return { n, col: idx % 7, row: Math.floor(idx / 7) }
  })
  const x0 = 62
  const y0 = 196
  const dx = 50
  const dy = 40

  return (
    <motion.svg
      className="hero-calendar"
      viewBox="0 0 440 420"
      aria-hidden="true"
      initial={{ opacity: 0, y: 40, rotate: 4 }}
      animate={{ opacity: 1, y: [0, -10, 0], rotate: 4 }}
      transition={{ opacity: { duration: 1, delay: 0.6 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.6 } }}
    >
      <defs>
        <filter id="hc-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="hc-head" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4fb0" />
          <stop offset="1" stopColor="#b5005f" />
        </linearGradient>
        <linearGradient id="hc-card" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d0412" />
          <stop offset="1" stopColor="#120e16" />
        </linearGradient>
      </defs>

      {/* lap */}
      <rect x="24" y="48" width="392" height="344" rx="30" fill="url(#hc-card)" stroke="#ff1f8f" strokeWidth="3" filter="url(#hc-glow)" />
      {/* fejléc */}
      <path d="M24 78 a30 30 0 0 1 30 -30 h332 a30 30 0 0 1 30 30 v52 h-392 z" fill="url(#hc-head)" />
      <text x="220" y="112" textAnchor="middle" fill="#fff" fontFamily="Anton, Impact, sans-serif" fontSize="34" letterSpacing="3">
        FOGLALÁS
      </text>
      {/* spirálgyűrűk */}
      {[110, 220, 330].map((x) => (
        <g key={x}>
          <rect x={x - 9} y="28" width="18" height="40" rx="9" fill="#07060a" stroke="#ff4fb0" strokeWidth="3" />
          <circle cx={x} cy="60" r="3" fill="#ff4fb0" />
        </g>
      ))}

      {/* hét napjai */}
      {DAYS.map((d, i) => (
        <text key={d} x={x0 + i * dx} y="162" textAnchor="middle" fill="#b3a9b9" fontFamily="Montserrat, sans-serif" fontWeight="700" fontSize="13">
          {d}
        </text>
      ))}
      <line x1="44" y1="174" x2="396" y2="174" stroke="rgba(255,31,143,.35)" strokeWidth="1.5" />

      {/* napok */}
      {cells.map(({ n, col, row }) => {
        const cx = x0 + col * dx
        const cy = y0 + row * dy
        if (n === BOOKED) {
          return (
            <g key={n}>
              <motion.circle
                cx={cx}
                cy={cy - 5}
                r="19"
                fill="#ff1f8f"
                filter="url(#hc-glow)"
                animate={{ r: [19, 21, 19] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
              <text x={cx} y={cy} textAnchor="middle" fill="#fff" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="16">
                {n}
              </text>
            </g>
          )
        }
        return (
          <g key={n}>
            <text
              x={cx}
              y={cy}
              textAnchor="middle"
              fill="#f5f2f7"
              opacity={n < 4 ? 0.3 : 0.85}
              fontFamily="Montserrat, sans-serif"
              fontWeight="600"
              fontSize="15"
            >
              {n}
            </text>
            {AVAILABLE.includes(n) && <circle cx={cx} cy={cy + 9} r="3" fill="#ff4fb0" />}
          </g>
        )
      })}

      {/* pipa jelvény a lefoglalt napon */}
      <g transform={`translate(${x0 + ((BOOKED - 1 + FIRST_COL) % 7) * dx + 18}, ${y0 + Math.floor((BOOKED - 1 + FIRST_COL) / 7) * dy - 26})`}>
        <circle r="11" fill="#07060a" stroke="#5dffa8" strokeWidth="2.5" />
        <path d="M-5 0 l3.5 3.5 l6.5 -7" fill="none" stroke="#5dffa8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* óra jelvény */}
      <g transform="translate(392, 372)" filter="url(#hc-glow)">
        <circle r="38" fill="#07060a" stroke="#ff1f8f" strokeWidth="3" />
        <circle r="28" fill="none" stroke="rgba(255,79,176,.5)" strokeWidth="2" />
        <motion.line
          x1="0" y1="0" x2="0" y2="-18"
          stroke="#fff" strokeWidth="3.5" strokeLinecap="round"
          style={{ originX: 0.5, originY: 1 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        />
        <line x1="0" y1="0" x2="12" y2="6" stroke="#ff4fb0" strokeWidth="3.5" strokeLinecap="round" />
        <circle r="4" fill="#ff1f8f" />
      </g>
    </motion.svg>
  )
}
