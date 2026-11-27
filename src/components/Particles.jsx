import { useMemo } from 'react'
import { Dumbbell, Apple, Heart } from 'lucide-react'

const ICONS = [Dumbbell, Apple, Heart]

// Lebegő neon részecskék – tisztán CSS animációval, hogy ne terhelje a JS-t.
// icons: pöttyök helyett edzéses / egészséges ikonok úsznak felfelé.
export default function Particles({ count: requested = 30, icons = false }) {
  // Mobilon kevesebb részecske a gördülékeny görgetésért.
  const count = typeof window !== 'undefined' && window.innerWidth < 700 ? Math.ceil(requested / 2) : requested
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: icons ? 16 + Math.random() * 14 : 2 + Math.random() * 5,
        dur: 8 + Math.random() * 14,
        delay: -Math.random() * 20,
        drift: (Math.random() - 0.5) * 120,
        Icon: ICONS[i % ICONS.length],
      })),
    [count, icons],
  )
  return (
    <div className={`particles ${icons ? 'particles-icons' : ''}`} aria-hidden>
      {dots.map(({ id, left, size, dur, delay, drift, Icon }) => (
        <span
          key={id}
          style={{
            left: `${left}%`,
            width: size,
            height: size,
            animationDuration: `${dur}s`,
            animationDelay: `${delay}s`,
            '--drift': `${drift}px`,
          }}
        >
          {icons && <Icon size={size} />}
        </span>
      ))}
    </div>
  )
}
