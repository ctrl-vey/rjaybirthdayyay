import { motion, useReducedMotion } from 'framer-motion'

const PETALS = [
  { id: 0, left: '6%', size: 12, delay: 0, duration: 15, color: '#dfa4a1', rot: 20 },
  { id: 1, left: '18%', size: 10, delay: 3.5, duration: 18, color: '#e6beaa', rot: -35 },
  { id: 2, left: '34%', size: 13, delay: 7, duration: 16, color: '#d48d8d', rot: 45 },
  { id: 3, left: '54%', size: 11, delay: 2, duration: 19, color: '#e8c4ae', rot: -15 },
  { id: 4, left: '72%', size: 12, delay: 5.5, duration: 17, color: '#dfa4a1', rot: 30 },
  { id: 5, left: '88%', size: 10, delay: 9, duration: 16, color: '#d89b96', rot: -40 },
]

const STARS = [
  { id: 0, top: '12%', left: '10%', size: 10, delay: 0.4 },
  { id: 1, top: '20%', left: '86%', size: 9, delay: 1.5 },
  { id: 2, top: '46%', left: '6%', size: 8, delay: 2.3 },
  { id: 3, top: '62%', left: '92%', size: 11, delay: 0.9 },
  { id: 4, top: '80%', left: '14%', size: 9, delay: 1.8 },
  { id: 5, top: '86%', left: '82%', size: 10, delay: 2.8 },
]

export default function AmbientBackdrop({ density = 'normal' }) {
  const reduced = useReducedMotion()
  const petals = density === 'festive' ? PETALS : PETALS.slice(0, 5)

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Subtle tiny twinkling stationery stars */}
      {STARS.map((s) => (
        <motion.svg
          key={s.id}
          viewBox="0 0 16 16"
          className="absolute"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          animate={reduced ? { opacity: 0.35 } : { opacity: [0.18, 0.58, 0.18], scale: [0.9, 1.15, 0.9] }}
          transition={{ duration: 4.5, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M8 1 L9.6 6.4 L15 8 L9.6 9.6 L8 15 L6.4 9.6 L1 8 L6.4 6.4 Z"
            fill="#c69a4b"
          />
        </motion.svg>
      ))}

      {/* Gentle drifting flower petals */}
      {!reduced &&
        petals.map((p) => (
          <motion.svg
            key={p.id}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: p.left, top: '-4%', width: p.size, height: p.size }}
            initial={{ y: '-5vh', x: 0, rotate: p.rot, opacity: 0 }}
            animate={{
              y: '108vh',
              x: [0, 22, -16, 18, 0],
              rotate: [p.rot, p.rot + 140, p.rot + 280],
              opacity: [0, 0.55, 0.55, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <path
              d="M10 2 C15 4, 17 11, 10 18 C3 11, 5 4, 10 2 Z"
              fill={p.color}
            />
          </motion.svg>
        ))}
    </div>
  )
}
