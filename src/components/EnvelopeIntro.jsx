import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getCarImageUrl, getPagePhotos } from '../utils/assets'
import { FlowerSticker, FlowerWaxSeal } from './Decorations'
import { scrapbookAudio } from '../utils/audio'

const PEEK_SLOTS = [
  { posClass: 'top-[12%] left-[4%] sm:top-[10%] sm:left-[9%] md:left-[14%] lg:left-[19%]', rotate: -9, zIndex: 5 },
  { posClass: 'top-[12%] right-[4%] sm:top-[10%] sm:right-[9%] md:right-[14%] lg:right-[19%]', rotate: 8, zIndex: 6 },
  { posClass: 'bottom-[12%] left-[4%] sm:bottom-[10%] sm:left-[9%] md:left-[14%] lg:left-[19%]', rotate: 7, zIndex: 7 },
  { posClass: 'bottom-[12%] right-[4%] sm:bottom-[10%] sm:right-[9%] md:right-[14%] lg:right-[19%]', rotate: -8, zIndex: 8 },
]

const foldTriangle = (points, fill) => (
  <svg
    viewBox="0 0 360 240"
    className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
    aria-hidden="true"
  >
    <polygon
      points={points}
      fill={fill}
      style={{ filter: 'drop-shadow(0 -1px 3px rgba(58, 12, 16, 0.35))' }}
    />
    <polygon points={points} filter="url(#envFiber)" opacity="0.3" style={{ mixBlendMode: 'multiply' }} />
  </svg>
)

const flapFaceStyle = {
  position: 'absolute',
  inset: 0,
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
}

const FLAP_CLIP = 'polygon(0 0, 100% 0, 54% 94%, 50% 100%, 46% 94%)'

const JOURNEY_W = 2400
const JOURNEY_H = 5200
// Longer, non-repetitive 2D F1 circuit with varied horizontal runs, sweeping arcs, and hairpins
const JOURNEY_PATH =
  'M 1200 140 ' +
  'L 1200 320 ' +
  'C 1200 470, 1780 460, 1860 640 ' +
  'C 1930 800, 1920 960, 1780 1120 ' +
  'C 1580 1340, 740 1320, 520 1560 ' +
  'C 390 1700, 420 1920, 480 2120 ' +
  'L 560 2420 ' +
  'C 640 2680, 1680 2720, 1820 3020 ' +
  'C 1940 3280, 1880 3480, 1640 3640 ' +
  'C 1320 3850, 620 3780, 540 4040 ' +
  'C 480 4240, 780 4380, 1180 4520 ' +
  'C 1520 4640, 1620 4760, 1520 4920 ' +
  'C 1440 5030, 1200 5020, 1200 5090'

const CHECKPOINT_TARGETS = [
  { x: 1860, y: 640, carScreenSide: 'right', contentSide: 'left' },
  { x: 520, y: 1560, carScreenSide: 'left', contentSide: 'right' },
  { x: 1820, y: 3020, carScreenSide: 'right', contentSide: 'left' },
  { x: 540, y: 4040, carScreenSide: 'left', contentSide: 'right' },
  { x: 1520, y: 4820, carScreenSide: 'right', contentSide: 'left' },
  { x: 1200, y: 5050, carScreenSide: 'center', contentSide: 'center' },
]

const VIDEO_PLACEHOLDERS = [
  { id: 'vid-1', title: 'Clip 01 · Pit Lane Laughs', duration: '0:18' },
  { id: 'vid-2', title: 'Clip 02 · Golden Hour Drive', duration: '0:24' },
  { id: 'vid-3', title: 'Clip 03 · Birthday Wishes', duration: '0:32' },
]

const CONFETTI_DROP = [
  { left: '8%', color: '#9e1b24', delay: 0.05, dur: 4.8, size: 8 },
  { left: '18%', color: '#c69a4b', delay: 0.4, dur: 5.4, size: 7 },
  { left: '29%', color: '#d99b96', delay: 0.15, dur: 5.1, size: 9 },
  { left: '42%', color: '#9e1b24', delay: 0.7, dur: 5.6, size: 7 },
  { left: '54%', color: '#c69a4b', delay: 0.25, dur: 4.9, size: 8 },
  { left: '67%', color: '#e4b8a5', delay: 0.55, dur: 5.5, size: 8 },
  { left: '78%', color: '#9e1b24', delay: 0.2, dur: 5.2, size: 7 },
  { left: '90%', color: '#c69a4b', delay: 0.65, dur: 5.3, size: 8 },
]

const F1_CONFETTI_COLORS = ['#9e1b24', '#dc2626', '#222428', '#fbf5e9', '#d4a656']

const LEFT_CANNON = Array.from({ length: 14 }, (_, i) => ({
  color: F1_CONFETTI_COLORS[i % F1_CONFETTI_COLORS.length],
  tx: `${12 + ((i * 19) % 52)}vw`,
  ty: `-${48 + ((i * 13) % 38)}dvh`,
  rot: 180 + i * 65,
  delay: (i % 5) * 0.08,
  size: 7 + (i % 3) * 2,
}))

const RIGHT_CANNON = Array.from({ length: 14 }, (_, i) => ({
  color: F1_CONFETTI_COLORS[(i + 2) % F1_CONFETTI_COLORS.length],
  tx: `-${12 + ((i * 17) % 52)}vw`,
  ty: `-${48 + ((i * 15) % 38)}dvh`,
  rot: -(180 + i * 65),
  delay: (i % 5) * 0.08,
  size: 7 + (i % 3) * 2,
}))

const RED_FIREWORKS = [
  { left: '20%', peakY: '-74dvh', delay: 0.1 },
  { left: '78%', peakY: '-70dvh', delay: 0.65 },
  { left: '50%', peakY: '-80dvh', delay: 1.2 },
]

const BUNTING_PALETTE = [
  { fill: '#9e1b24', pattern: 'dots', accent: '#fbf5e9' },
  { fill: '#f3e5cc', pattern: 'stripes', accent: '#d4a656' },
  { fill: '#d4a656', pattern: 'solid', accent: '#fff5cc' },
  { fill: '#e4b8a5', pattern: 'dots', accent: '#9e1b24' },
  { fill: '#c97a7e', pattern: 'stripes', accent: '#fbf5e9' },
]

const SIDE_BALLOONS = [
  { posClass: 'left-[2%] sm:left-[4%]', height: '78dvh', wClass: 'w-10 sm:w-14', color: '#9e1b24', shade: '#6f1018', delay: 0.35, dur: 4.6 },
  { posClass: 'left-[8%] sm:left-[10%]', height: '62dvh', wClass: 'w-8 sm:w-11', color: '#d4a656', shade: '#a67c32', delay: 0.55, dur: 5.2 },
  { posClass: 'left-[1%] sm:left-[2.5%] hidden sm:flex', height: '48dvh', wClass: 'w-9 sm:w-12', color: '#e4b8a5', shade: '#c48f7b', delay: 0.7, dur: 4.9 },
  { posClass: 'right-[2%] sm:right-[4%]', height: '80dvh', wClass: 'w-10 sm:w-14', color: '#d4a656', shade: '#a67c32', delay: 0.4, dur: 4.8 },
  { posClass: 'right-[8%] sm:right-[10%]', height: '60dvh', wClass: 'w-8 sm:w-11', color: '#c97a7e', shade: '#995054', delay: 0.6, dur: 5.4 },
  { posClass: 'right-[1%] sm:right-[2.5%] hidden sm:flex', height: '46dvh', wClass: 'w-9 sm:w-12', color: '#9e1b24', shade: '#6f1018', delay: 0.75, dur: 5.0 },
]

function ropePoint(t, p0y = 10, p1y = 98, p2y = 10) {
  const mt = 1 - t
  const x = 1200 * t
  const y = mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y
  const dy = 2 * mt * (p1y - p0y) + 2 * t * (p2y - p1y)
  const angle = (Math.atan2(dy, 1200) * 180) / Math.PI
  return { x, y, angle }
}

function BuntingRow({ flagCount, bulbCount, p0y, p1y, p2y, paletteOffset = 0, flagScale = 1, delay = 0.2 }) {
  return (
    <motion.div
      initial={{ y: -110, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, type: 'spring', stiffness: 120, damping: 12 }}
      className="w-full"
    >
      <svg viewBox="0 0 1200 135" preserveAspectRatio="none" className="w-full h-20 sm:h-28 block overflow-visible">
        <path
          d={`M 0 ${p0y} Q 600 ${p1y}, 1200 ${p2y}`}
          fill="none"
          stroke="#7c6552"
          strokeWidth="2.6"
          filter="url(#ropeShadow)"
        />

        {Array.from({ length: flagCount }, (_, i) => {
          const t = (i + 0.75) / (flagCount + 0.5)
          const { x, y, angle } = ropePoint(t, p0y, p1y, p2y)
          const style = BUNTING_PALETTE[(i + paletteOffset) % BUNTING_PALETTE.length]
          return (
            <g key={`flag-${i}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${flagScale})`}>
              <g className="bunting-flag-sway" style={{ animationDelay: `${(i + paletteOffset) * 0.18}s` }}>
                <path
                  d="M -25 0 Q 0 3, 25 0 Q 13 25, 0 48 Q -13 25, -25 0 Z"
                  fill={style.fill}
                  stroke="rgba(92, 70, 52, 0.25)"
                  strokeWidth="1"
                />
                {style.pattern === 'dots' && (
                  <path d="M -25 0 Q 0 3, 25 0 Q 13 25, 0 48 Q -13 25, -25 0 Z" fill="url(#buntingDots)" />
                )}
                {style.pattern === 'stripes' && (
                  <path d="M -25 0 Q 0 3, 25 0 Q 13 25, 0 48 Q -13 25, -25 0 Z" fill="url(#buntingStripes)" />
                )}
                <line x1="-22" y1="3.5" x2="22" y2="3.5" stroke="rgba(255,253,248,0.45)" strokeWidth="1" strokeDasharray="3 2" />
              </g>
            </g>
          )
        })}

        {Array.from({ length: bulbCount }, (_, i) => {
          const t = (i + 0.25) / (bulbCount - 0.5)
          const { x, y } = ropePoint(t, p0y, p1y, p2y)
          return (
            <motion.g
              key={`bulb-${i}`}
              transform={`translate(${x} ${y})`}
              initial={{ opacity: 0.15 }}
              animate={{ opacity: [0.65, 1, 0.72, 1] }}
              transition={{
                delay: delay + 0.35 + i * 0.08,
                duration: 2.4 + (i % 3) * 0.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <circle cx="0" cy="10" r="17" fill="url(#bulbHalo)" />
              <rect x="-2.5" y="-1" width="5" height="4.5" rx="1" fill="#4a3b31" />
              <ellipse cx="0" cy="8.5" rx="4.2" ry="6" fill="#fff4c4" stroke="#f5c249" strokeWidth="0.8" />
            </motion.g>
          )
        })}
      </svg>
    </motion.div>
  )
}

function PartyDecorations() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Shared SVG defs for patterns, glow & rope shadow */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id="buntingDots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.6" fill="#fffdf8" opacity="0.55" />
          </pattern>
          <pattern id="buntingStripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#fffdf8" strokeWidth="2.5" opacity="0.4" />
          </pattern>
          <radialGradient id="bulbHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe599" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ffd166" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
          <filter id="ropeShadow" x="-5%" y="-10%" width="110%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#4a3525" floodOpacity="0.22" />
          </filter>
        </defs>
      </svg>

      {/* Row 1 & Row 2: Crossing banderitas garlands + fairy lights */}
      <div className="relative w-full h-28 sm:h-36">
        <div className="absolute inset-x-0 top-0">
          <BuntingRow flagCount={13} bulbCount={14} p0y={6} p1y={92} p2y={68} paletteOffset={0} flagScale={0.96} delay={0.2} />
        </div>
        <div className="absolute inset-x-0 top-0 opacity-95">
          <BuntingRow flagCount={12} bulbCount={13} p0y={70} p1y={90} p2y={6} paletteOffset={2} flagScale={0.9} delay={0.36} />
        </div>
      </div>

      {/* Side balloons with strings anchored/tied at the bottom edge of the screen */}
      {SIDE_BALLOONS.map((b, i) => (
        <motion.div
          key={`bal-${i}`}
          initial={{ y: '35dvh', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: b.delay, type: 'spring', stiffness: 90, damping: 13 }}
          style={{ height: b.height }}
          className={`absolute bottom-0 ${b.posClass} flex flex-col items-center`}
        >
          <div className="balloon-sway h-full flex flex-col items-center" style={{ animationDuration: `${b.dur}s` }}>
            <svg viewBox="0 0 60 76" className={`${b.wClass} h-auto shrink-0 overflow-visible drop-shadow-sm`}>
              <defs>
                <radialGradient id={`balGrad-${i}`} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
                  <stop offset="35%" stopColor={b.color} />
                  <stop offset="100%" stopColor={b.shade} />
                </radialGradient>
              </defs>
              <path
                d="M30 4 C46 4, 56 18, 56 34 C56 52, 40 66, 30 69 C20 66, 4 52, 4 34 C4 18, 14 4, 30 4 Z"
                fill={`url(#balGrad-${i})`}
              />
              <ellipse cx="19" cy="22" rx="4.5" ry="9" transform="rotate(-22 19 22)" fill="#fffdf8" opacity="0.45" />
              <polygon points="27,69 33,69 30,74" fill={b.shade} />
            </svg>
            {/* Continuous string anchored all the way to the bottom edge */}
            <svg viewBox="0 0 16 100" preserveAspectRatio="none" className="w-3 flex-1 min-h-0 overflow-visible">
              <path d="M 8 0 Q 3 25, 9 50 T 8 100" fill="none" stroke="#9c8976" strokeWidth="1.3" opacity="0.85" />
            </svg>
            <span className="w-2 h-2 rounded-full bg-[#9c8976] shrink-0" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function CuteBirthdayCake({ flameState, showSmoke }) {
  // flameState: 'unlit' | 'lit' | 'blowing'
  return (
    <svg
      viewBox="0 0 180 150"
      className="w-60 sm:w-72 md:w-80 h-auto drop-shadow-[0_14px_24px_rgba(64,42,26,0.2)] overflow-visible"
      role="img"
      aria-label={flameState === 'lit' ? 'Lit birthday cake with glowing candle' : 'Birthday cake'}
    >
      <defs>
        <linearGradient id="cakeSponge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9b48a" />
          <stop offset="45%" stopColor="#f3dec0" />
          <stop offset="100%" stopColor="#c5996c" />
        </linearGradient>
        <linearGradient id="cakeIcing" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#89161f" />
          <stop offset="42%" stopColor="#c42f3a" />
          <stop offset="100%" stopColor="#77111a" />
        </linearGradient>
        <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd782" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ffba4d" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="90" cy="128" rx="68" ry="11" fill="#dcccb3" />
      <ellipse cx="90" cy="126" rx="58" ry="8" fill="#fffdf8" stroke="#c5b193" strokeWidth="1.2" />
      <path d="M40 76 v46 a50 11 0 0 0 100 0 V76 z" fill="url(#cakeSponge)" />
      <path d="M40 100 a50 11 0 0 0 100 0" fill="none" stroke="#fffdf8" strokeWidth="4.5" opacity="0.88" />
      <path
        d="M40 76 a50 12 0 0 1 100 0 v11 q-7 13 -14 3 t-14 8 -14 -4 -14 7 -15 -5 -15 5 -14 -11 z"
        fill="url(#cakeIcing)"
      />
      <ellipse cx="90" cy="76" rx="50" ry="12" fill="#ba2934" />
      {[54, 72, 90, 108, 126].map((cx) => (
        <circle key={cx} cx={cx} cy="76" r="2.6" fill="#fffdf8" opacity="0.9" />
      ))}
      <rect x="86" y="42" width="8" height="33" rx="2" fill="#fffdf8" stroke="#dcccb3" strokeWidth="1" />
      <path d="M86 50 l8 -4 M86 59 l8 -4 M86 68 l8 -4" stroke="#9e1b24" strokeWidth="2" />
      <line x1="90" y1="42" x2="90" y2="37" stroke="#4a3b31" strokeWidth="1.4" strokeLinecap="round" />

      {/* Smooth CSS-animated flame anchored at the wick + wind-blow streaks */}
      {(flameState === 'lit' || flameState === 'blowing') && (
        <g className={flameState === 'blowing' ? 'candle-flame-blow' : 'candle-flame-flicker'}>
          <circle cx="90" cy="29" r="24" fill="url(#candleGlow)" />
          <path d="M90 18 C95 26, 95 35, 90 37.5 C85 35, 85 26, 90 18 Z" fill="#f5a623" />
          <path d="M90 24 C92.5 29, 92.5 34, 90 36 C87.5 34, 87.5 29, 90 24 Z" fill="#fff5cc" />
        </g>
      )}

      {/* Subtle wind/breath streaks sweeping across the candle when blowing */}
      {flameState === 'blowing' && (
        <g fill="none" stroke="#b8a99a" strokeLinecap="round">
          {[
            { d: 'M 42 26 Q 66 23, 86 27', w: 1.6, delay: 0 },
            { d: 'M 36 33 Q 64 31, 88 34', w: 1.3, delay: 0.08 },
            { d: 'M 48 19 Q 70 18, 86 21', w: 1.1, delay: 0.14 },
          ].map((b, i) => (
            <motion.path
              key={i}
              d={b.d}
              strokeWidth={b.w}
              initial={{ pathLength: 0, opacity: 0, x: -10 }}
              animate={{ pathLength: [0, 1, 0.4], opacity: [0, 0.75, 0], x: [0, 18, 34] }}
              transition={{ duration: 0.55, delay: b.delay, ease: 'easeOut' }}
            />
          ))}
        </g>
      )}

      {/* Rising smoke puffs after the flame is blown out */}
      {showSmoke && (
        <g>
          {[0, 1, 2, 3].map((sIdx) => (
            <motion.circle
              key={sIdx}
              cx={90}
              cy={35}
              r={3}
              fill="#b0a69d"
              initial={{ cy: 36, cx: 90, r: 2.5, opacity: 0 }}
              animate={{
                cy: [36, 20, 4, -8],
                cx: [90, 90 + (sIdx % 2 === 0 ? 7 : -6), 90 + (sIdx % 2 === 0 ? 12 : -10), 90 + (sIdx % 2 === 0 ? 16 : -14)],
                r: [2.5, 5, 7.5, 10],
                opacity: [0, 0.6, 0.35, 0],
              }}
              transition={{
                duration: 2.1,
                delay: sIdx * 0.28,
                repeat: 2,
                ease: 'easeOut',
              }}
            />
          ))}
        </g>
      )}
    </svg>
  )
}

export default function EnvelopeIntro({ phase = 'closed', onOpen }) {
  const { page1, page2, recipientName } = SITE_CONFIG
  const isClosed = phase === 'closed'
  const isOpening = phase === 'opening'
  const isRevealed = phase === 'revealed'
  const [selectedPhotoId, setSelectedPhotoId] = useState(null)
  const [letterStage, setLetterStage] = useState(phase === 'revealed' ? 'settled' : 'inside')
  const [failedImages, setFailedImages] = useState({})
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const peekingPhotos = useMemo(() => getPagePhotos(1).slice(0, 4), [])
  // Distribute all 13 unused photos across the 5 checkpoints without repetition
  const stopConfigs = useMemo(() => {
    const p2 = getPagePhotos(2)
    const p3 = getPagePhotos(3)
    const p4 = getPagePhotos(4)
    const p5 = getPagePhotos(5)
    return [
      {
        id: 'stop-1',
        type: 'collage',
        photos: [p3[0], p3[1], p3[2]].filter(Boolean),
        title: p3[0]?.title || 'Sector 1 · First Spark',
        message: p3[0]?.message,
      },
      {
        id: 'stop-2',
        type: 'stack',
        photos: p2.slice(0, 4),
        title: p3[1]?.title || 'Sector 2 · Through the Curves',
        message: p3[1]?.message,
      },
      {
        id: 'stop-3',
        type: 'collage',
        photos: [p3[3], p4[0]].filter(Boolean),
        title: p3[2]?.title || 'Sector 3 · Hairpin Glow',
        message: p3[2]?.message,
      },
      {
        id: 'stop-4',
        type: 'collage',
        photos: [p4[1], p4[2]].filter(Boolean),
        title: p4[1]?.title || 'Pit Lane Keepsakes',
        message: p4[1]?.message,
      },
      {
        id: 'stop-5',
        type: 'stack',
        photos: p5.slice(0, 3),
        title: p5[0]?.title || 'Finish Line Memories',
        message: p5[0]?.message,
      },
      {
        id: 'stop-6',
        type: 'videos',
        photos: [],
        title: 'Race Highlights · Video Reels',
        message: 'Tap any video reel to play',
      },
    ]
  }, [])
  const [stackOrders, setStackOrders] = useState({
    1: [0, 1, 2, 3],
    4: [0, 1, 2],
  })
  const [videosHovered, setVideosHovered] = useState(false)
  const [playingVideoId, setPlayingVideoId] = useState(null)

  const swapStackSlot = useCallback((stopIdx, slotIdx, frontSlot) => {
    setStackOrders((prev) => {
      const curr = [...(prev[stopIdx] || [])]
      if (!curr.length) return prev
      if (slotIdx === frontSlot) {
        const first = curr.shift()
        curr.push(first)
      } else {
        ;[curr[slotIdx], curr[frontSlot]] = [curr[frontSlot], curr[slotIdx]]
      }
      return { ...prev, [stopIdx]: curr }
    })
  }, [])
  const carUrl = getCarImageUrl()
  const scrollBoxRef = useRef(null)
  const trackSectionRef = useRef(null)
  const cakeSectionRef = useRef(null)
  const cameraRef = useRef(null)
  const cameraPosRef = useRef({ x: 0, y: 0 })
  const anchorRatioRef = useRef(0.5)
  const journeyPathRef = useRef(null)
  const journeyCarRef = useRef(null)
  const journeyDistRef = useRef(0)
  const stopDistancesRef = useRef([])
  const [checkpointPts, setCheckpointPts] = useState([])
  const [activeStop, setActiveStop] = useState(-1)
  const [isDriving, setIsDriving] = useState(false)
  const [unlockedStops, setUnlockedStops] = useState(0)
  const [cakeStage, setCakeStage] = useState('unlit') // 'unlit' | 'lit' | 'countdown' | 'blown'
  const [blowCount, setBlowCount] = useState(3)
  const cakeTimersRef = useRef([])

  const [scrollLocked, setScrollLocked] = useState(false)
  const journeyStarted = isDriving || activeStop >= 0
  const reachedLastStop = activeStop === stopConfigs.length - 1 && !isDriving

  useEffect(() => {
    return () => {
      cakeTimersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    if (!journeyStarted) {
      setScrollLocked(false)
      return
    }
    if (reachedLastStop) {
      setScrollLocked(false)
      return
    }
    const t = window.setTimeout(() => setScrollLocked(true), 420)
    return () => window.clearTimeout(t)
  }, [journeyStarted, reachedLastStop])

  const handleLightCake = () => {
    if (cakeStage === 'lit' || cakeStage === 'countdown' || cakeStage === 'blowing') return
    cakeTimersRef.current.forEach((id) => window.clearTimeout(id))
    cakeTimersRef.current = []
    setCakeStage('lit')
    setBlowCount(3)

    scrapbookAudio.playHappyBirthday(() => {
      setCakeStage('countdown')
      setBlowCount(3)
      const t2 = window.setTimeout(() => setBlowCount(2), 1000)
      const t1 = window.setTimeout(() => setBlowCount(1), 2000)
      const tBlowing = window.setTimeout(() => setCakeStage('blowing'), 3000)
      const tBlown = window.setTimeout(() => {
        setCakeStage('blown')
        scrapbookAudio.playConfettiPop()
      }, 3550)
      cakeTimersRef.current.push(t2, t1, tBlowing, tBlown)
    })
  }

  const updateCameraToPoint = useCallback((wx, wy, instant = false, targetAnchor = 0.5) => {
    const vp = trackSectionRef.current
    const cam = cameraRef.current
    if (!vp || !cam) return
    const vw = vp.clientWidth
    const vh = vp.clientHeight

    if (instant) {
      anchorRatioRef.current = targetAnchor
      cameraPosRef.current = {
        x: Math.max(-320, Math.min(JOURNEY_W - vw + 320, wx - vw * targetAnchor)),
        y: Math.max(0, Math.min(JOURNEY_H - vh, wy - vh * 0.46)),
      }
    } else {
      anchorRatioRef.current += (targetAnchor - anchorRatioRef.current) * 0.045
      const targetX = Math.max(-320, Math.min(JOURNEY_W - vw + 320, wx - vw * anchorRatioRef.current))
      const targetY = Math.max(0, Math.min(JOURNEY_H - vh, wy - vh * 0.46))
      cameraPosRef.current = {
        x: cameraPosRef.current.x + (targetX - cameraPosRef.current.x) * 0.08,
        y: cameraPosRef.current.y + (targetY - cameraPosRef.current.y) * 0.08,
      }
    }
    cam.style.transform = `translate3d(${-cameraPosRef.current.x}px, ${-cameraPosRef.current.y}px, 0)`
  }, [])

  const placeJourneyCar = useCallback(
    (dist, instantCamera = false, targetAnchor = 0.5) => {
      const pathEl = journeyPathRef.current
      const carEl = journeyCarRef.current
      if (!pathEl || !carEl) return
      const total = pathEl.getTotalLength()
      const clamped = Math.max(0, Math.min(dist, total))
      const pt = pathEl.getPointAtLength(clamped)
      const ahead = pathEl.getPointAtLength(Math.min(clamped + 6, total))
      const behind = pathEl.getPointAtLength(Math.max(clamped - 6, 0))
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI
      carEl.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${angle})`)
      updateCameraToPoint(pt.x, pt.y, instantCamera, targetAnchor)
    },
    [updateCameraToPoint],
  )

  useEffect(() => {
    if (!isRevealed) return
    const pathEl = journeyPathRef.current
    if (!pathEl) return
    const total = pathEl.getTotalLength()
    const count = Math.min(stopConfigs.length, CHECKPOINT_TARGETS.length)
    const dists = []
    const pts = []

    for (let i = 0; i < count; i++) {
      const target = CHECKPOINT_TARGETS[i]
      let bestDist = 0
      let bestDiff = Infinity
      const samples = 480
      for (let s = 0; s <= samples; s++) {
        const d = (s / samples) * total
        const p = pathEl.getPointAtLength(d)
        const diff = Math.hypot(p.x - target.x, p.y - target.y)
        if (diff < bestDiff) {
          bestDiff = diff
          bestDist = d
        }
      }
      dists.push(bestDist)
      pts.push(pathEl.getPointAtLength(bestDist))
    }

    stopDistancesRef.current = dists
    setCheckpointPts(pts)
    journeyDistRef.current = 0
    placeJourneyCar(0, true, 0.5)
  }, [isRevealed, stopConfigs.length, placeJourneyCar])

  const driveToStop = useCallback(
    (targetIdx) => {
      if (isDriving) return
      const pathEl = journeyPathRef.current
      const dists = stopDistancesRef.current
      if (!pathEl || targetIdx >= dists.length) return

      // Ensure track section is aligned in viewport before locking scroll
      if (activeStop === -1) {
        trackSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
      }

      const side = CHECKPOINT_TARGETS[targetIdx]?.carScreenSide || 'left'
      const targetAnchor = side === 'center' ? 0.5 : side === 'right' ? 0.85 : 0.15
      setIsDriving(true)

      animate(journeyDistRef.current, dists[targetIdx], {
        duration: 2.1,
        ease: [0.35, 0.05, 0.25, 1],
        onUpdate: (val) => {
          journeyDistRef.current = val
          placeJourneyCar(val, false, targetAnchor)
        },
        onComplete: () => {
          setIsDriving(false)
          setActiveStop(targetIdx)
          setUnlockedStops((prev) => Math.max(prev, targetIdx + 1))
        },
      })
    },
    [activeStop, isDriving, placeJourneyCar],
  )

  const handlePrevStop = useCallback(() => {
    if (isDriving || activeStop <= 0) return
    driveToStop(activeStop - 1)
  }, [activeStop, driveToStop, isDriving])

  const handleCarTap = () => {
    if (isDriving) return
    driveToStop(activeStop + 1)
  }

  useEffect(() => {
    if (phase === 'closed') {
      setLetterStage('inside')
      setSelectedPhotoId(null)
      return
    }
    if (phase === 'revealed') {
      setLetterStage('settled')
      return
    }
    const slideTimer = window.setTimeout(() => setLetterStage('slidingOut'), 650)
    const settleTimer = window.setTimeout(() => setLetterStage('settled'), 1500)
    return () => {
      window.clearTimeout(slideTimer)
      window.clearTimeout(settleTimer)
    }
  }, [phase])

  const headingText = recipientName
    ? `${page2.heading.replace('!', '')}, ${recipientName}!`
    : page2.heading
  const selectedPhoto = peekingPhotos.find((p) => p.id === selectedPhotoId) || null

  const unifiedEnvelopeAnimate =
    letterStage === 'settled'
      ? { y: 0, scale: 1, rotate: 0 }
      : isOpening
        ? { y: 36, scale: 1, rotate: 0 }
        : { y: [0, -9, 0], scale: 1, rotate: -3.5 }

  const unifiedEnvelopeTransition =
    letterStage === 'settled'
      ? { duration: 0.78, ease: [0.22, 1, 0.36, 1] }
      : isOpening
        ? { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
        : { y: { repeat: Infinity, duration: 4.2, ease: 'easeInOut' } }

  const envelopeExitAnimate = letterStage === 'settled' ? { y: 220, opacity: 0 } : { y: 0, opacity: 1 }
  const envelopeExitTransition = { duration: 0.72, ease: [0.35, 0, 0.2, 1] }

  return (
    <div
      ref={scrollBoxRef}
      onScroll={() => {
        // Prevent scrolling back up to the letter once the racing journey has started
        if (journeyStarted && scrollBoxRef.current && trackSectionRef.current) {
          const minTop = trackSectionRef.current.offsetTop
          if (scrollBoxRef.current.scrollTop < minTop) {
            scrollBoxRef.current.scrollTop = minTop
          }
        }
      }}
      className={`relative w-full h-full overflow-x-hidden ${
        !isRevealed
          ? 'overflow-hidden flex items-center justify-center'
          : scrollLocked
            ? 'overflow-y-hidden'
            : 'overflow-y-auto scroll-smooth'
      }`}
    >
      <div className="relative w-full h-[96dvh] min-h-[96dvh] flex items-center justify-center shrink-0">
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <filter id="envFiber" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" />
              <feColorMatrix values="0 0 0 0 .42 0 0 0 0 .25 0 0 0 0 .25 0 0 0 1 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <linearGradient id="envSide" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a81f29" />
              <stop offset="100%" stopColor="#77111a" />
            </linearGradient>
            <linearGradient id="envBottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b5242f" />
              <stop offset="100%" stopColor="#81141e" />
            </linearGradient>
          </defs>
        </svg>

        {isRevealed &&
          peekingPhotos.map((photo, idx) => {
            const slot = PEEK_SLOTS[idx % PEEK_SLOTS.length]
            const isSelected = selectedPhotoId === photo.id

            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhotoId(isSelected ? null : photo.id)}
                aria-label={`View Polaroid photograph ${idx + 1}`}
                initial={{ opacity: 0, scale: 0.78, rotate: slot.rotate * 1.25 }}
                animate={
                  isSelected
                    ? { opacity: 0, scale: 0.9, rotate: slot.rotate }
                    : {
                        opacity: 1,
                        scale: 1,
                        rotate: [slot.rotate, slot.rotate + (idx % 2 === 0 ? 1.5 : -1.5), slot.rotate],
                      }
                }
                whileHover={{ scale: 1.06, y: -6, rotate: slot.rotate * 0.4 }}
                whileTap={{ scale: 0.98 }}
                transition={
                  isSelected
                    ? { duration: 0.2 }
                    : {
                        opacity: { duration: 0.35, delay: 0.08 + idx * 0.08 },
                        scale: { type: 'spring', stiffness: 250, damping: 19, delay: 0.08 + idx * 0.08 },
                        rotate: { repeat: Infinity, duration: 3.6 + idx * 0.4, ease: 'easeInOut', delay: idx * 0.35 },
                      }
                }
                style={{ zIndex: slot.zIndex }}
                className={`polaroid-frame absolute ${slot.posClass} w-[clamp(155px,42vw,280px)] p-2 pb-6 sm:p-2.5 sm:pb-8 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b24]`}
              >
                {failedImages[photo.id] ? (
                  <div className="w-full aspect-[4/3] flex items-center justify-center bg-[#efe6d6] text-xs text-[#7c695a]">
                    Photo
                  </div>
                ) : (
                  <img
                    src={photo.src}
                    alt={photo.caption || photo.title || 'Birthday memory'}
                    onError={() => setFailedImages((prev) => ({ ...prev, [photo.id]: true }))}
                    className="block w-full h-auto aspect-[4/3] object-cover rounded-[1px]"
                  />
                )}
              </motion.button>
            )
          })}

        <div className="relative flex items-center justify-center w-full h-full pointer-events-none">
          {!isRevealed && (
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: isClosed ? 1 : 0, y: isClosed ? -175 : -190 }}
              transition={{ duration: 0.38 }}
              className="font-serif-display italic text-2xl sm:text-3xl md:text-4xl text-[#322823] absolute text-center pointer-events-none"
              style={{ zIndex: 12 }}
            >
              A little surprise for you!
            </motion.h1>
          )}

          <motion.div
            role={isClosed ? 'button' : undefined}
            tabIndex={isClosed ? 0 : undefined}
            aria-label={isClosed ? 'Open birthday envelope' : undefined}
            onClick={() => isClosed && onOpen?.()}
            onKeyDown={(e) => {
              if (isClosed && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                onOpen?.()
              }
            }}
            className={`relative flex items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#9e1b24] ${
              isClosed ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{ width: 'clamp(275px, 84vw, 390px)', aspectRatio: '360 / 240', zIndex: 20 }}
            animate={unifiedEnvelopeAnimate}
            whileHover={isClosed ? { scale: 1.025, rotate: -2 } : undefined}
            whileTap={isClosed ? { scale: 0.99 } : undefined}
            transition={unifiedEnvelopeTransition}
          >
            {!isRevealed && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ zIndex: 1 }}
                animate={envelopeExitAnimate}
                transition={envelopeExitTransition}
              >
                <motion.span
                  className="absolute left-[8%] right-[8%] -bottom-7 h-8 rounded-full pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at center, rgba(66, 40, 26, 0.34) 0%, transparent 72%)' }}
                  animate={isOpening ? { scale: 1.06, opacity: 0.36 } : { scale: [1, 0.92, 1], opacity: [0.34, 0.22, 0.34] }}
                  transition={isOpening ? { duration: 0.5 } : { repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
                />
                <span
                  className="absolute inset-0 rounded-[3px]"
                  style={{
                    background: 'linear-gradient(180deg, #5c0c13 0%, #7d131d 100%)',
                    boxShadow: '0 22px 42px -18px rgba(74, 34, 24, 0.45), 0 4px 12px rgba(74, 34, 24, 0.2)',
                  }}
                />
              </motion.div>
            )}

            <motion.article
              aria-label="Birthday letter"
              aria-hidden={isClosed}
              onClick={(e) => {
                if (!isRevealed) return
                e.stopPropagation()
                if (selectedPhotoId) setSelectedPhotoId(null)
              }}
              initial={false}
              animate={
                letterStage === 'inside'
                  ? { y: 0, scale: isMobile ? 0.45 : 0.86 }
                  : letterStage === 'slidingOut'
                    ? { y: -160, scale: isMobile ? 0.78 : 0.96 }
                    : { y: 0, scale: selectedPhotoId ? 0.96 : 1 }
              }
              transition={{ duration: letterStage === 'slidingOut' ? 0.82 : 0.84, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex: letterStage === 'settled' ? 20 : 2,
                pointerEvents: letterStage === 'settled' ? 'auto' : 'none',
              }}
              className="letter-sheet-paper absolute w-[min(84vw,320px)] aspect-[3/4] sm:w-[410px] sm:aspect-[360/232] rounded-[3px] px-5 sm:px-8 py-5 sm:py-6 text-center flex flex-col justify-center overflow-hidden"
            >
              <h1 className="font-serif-display italic font-semibold text-xl sm:text-2xl text-[#9e1b24] m-0 mb-2.5 leading-tight">
                {headingText}
              </h1>

              <div className="space-y-1.5 sm:space-y-2 px-1">
                {page2.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="font-hand text-base sm:text-lg leading-snug text-[#3a2e27] m-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.article>

            {!isRevealed && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ zIndex: 3 }}
                animate={envelopeExitAnimate}
                transition={envelopeExitTransition}
              >
                {foldTriangle('0,0 186,132 0,240', 'url(#envSide)')}
                {foldTriangle('360,0 174,132 360,240', 'url(#envSide)')}
                {foldTriangle('0,240 170,118 180,114 190,118 360,240', 'url(#envBottom)')}
              </motion.div>
            )}

            {!isRevealed && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ perspective: 1200, zIndex: isOpening ? 1 : 4, transition: 'z-index 0s 0.38s' }}
                animate={envelopeExitAnimate}
                transition={envelopeExitTransition}
              >
                <motion.span
                  className="absolute inset-x-0 top-0 block"
                  style={{ height: '58%', transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  animate={{ rotateX: isOpening ? 178 : 0 }}
                  transition={{ delay: 0.05, duration: 0.72, ease: [0.42, 0, 0.22, 1] }}
                >
                  <span style={flapFaceStyle}>
                    <span
                      className="absolute inset-0 block"
                      style={{
                        clipPath: FLAP_CLIP,
                        background: 'linear-gradient(180deg, #981822 0%, #bd2834 100%)',
                        filter: 'drop-shadow(0 3px 4px rgba(58, 12, 16, 0.35))',
                      }}
                    />
                    <span
                      className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
                      style={{
                        width: 'clamp(50px, 13vw, 66px)',
                        height: 'clamp(50px, 13vw, 66px)',
                        bottom: '-24px',
                        filter: 'drop-shadow(0 4px 6px rgba(58, 12, 16, 0.42))',
                      }}
                    >
                      <FlowerWaxSeal half="full" className="w-full h-full" />
                    </span>
                  </span>
                  <span
                    style={{
                      ...flapFaceStyle,
                      transform: 'rotateX(180deg) scaleY(-1)',
                      clipPath: FLAP_CLIP,
                      background: 'repeating-linear-gradient(45deg, #efe4d0 0 7px, #e3d2b5 7px 14px)',
                    }}
                  />
                </motion.span>
              </motion.div>
            )}
          </motion.div>

          {!isRevealed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: isClosed ? 0.9 : 0, y: isClosed ? 175 : 190 }}
              transition={{ duration: 0.3 }}
              className="font-hand text-2xl sm:text-3xl text-[#6c5749] absolute pointer-events-none"
              style={{ zIndex: 12 }}
            >
              {page1.prompt}
            </motion.p>
          )}

          {isRevealed && (
            <motion.button
              type="button"
              onClick={() => trackSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              aria-label="Scroll down to car track"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 0.8, y: [0, 3, 0] }}
              whileHover={{ opacity: 1, scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              transition={{
                opacity: { delay: 0.3, duration: 0.45 },
                y: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
              }}
              className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#c5b193]/60 bg-[#fbf5e9]/75 text-[8px] sm:text-[9px] tracking-wide text-[#6c5749] hover:text-[#9e1b24] hover:border-[#9e1b24] absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b24]"
              style={{ zIndex: 15 }}
            >
              <span>Scroll down</span>
              <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.button>
          )}
        </div>
      </div>

      {isRevealed && (
        <section
          ref={trackSectionRef}
          aria-label="Interactive 2D Formula 1 racing journey"
          className="relative w-full h-[100dvh] min-h-[100dvh] overflow-hidden shrink-0"
        >
          {!journeyStarted && (
            <button
              type="button"
              onClick={() => scrollBoxRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-paper absolute top-3 left-3 z-20 text-xs px-3 py-1.5"
            >
              ↑ Letter
            </button>
          )}

          <div
            ref={cameraRef}
            className="relative will-change-transform"
            style={{ width: JOURNEY_W, height: JOURNEY_H }}
          >
            <svg
              width={JOURNEY_W}
              height={JOURNEY_H}
              viewBox={`0 0 ${JOURNEY_W} ${JOURNEY_H}`}
              className="block overflow-visible"
              role="img"
              aria-label="Winding 2D Formula 1 asphalt circuit"
            >
              <defs>
                <filter id="f1AsphaltGrain" x="0%" y="0%" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix values="0 0 0 0 0.72 0 0 0 0 0.74 0 0 0 0 0.78 0 0 0 0.14 0" />
                  <feComposite in2="SourceGraphic" operator="in" />
                </filter>
                <pattern id="chkFinish" width="12" height="12" patternUnits="userSpaceOnUse">
                  <rect width="12" height="12" fill="#fbf5e9" />
                  <rect width="6" height="6" fill="#222326" />
                  <rect x="6" y="6" width="6" height="6" fill="#222326" />
                </pattern>
              </defs>

              <path d={JOURNEY_PATH} fill="none" stroke="#d6c6ad" strokeWidth="52" strokeLinecap="round" opacity="0.55" />
              <path d={JOURNEY_PATH} fill="none" stroke="#ebe2d1" strokeWidth="45" strokeLinecap="round" />
              <path d={JOURNEY_PATH} fill="none" stroke="#9e1b24" strokeWidth="44" strokeDasharray="10 12" opacity="0.55" />
              <path d={JOURNEY_PATH} fill="none" stroke="#282b30" strokeWidth="38" strokeLinecap="round" />
              <path d={JOURNEY_PATH} fill="none" stroke="#585d66" strokeWidth="36" strokeLinecap="round" filter="url(#f1AsphaltGrain)" />
              <path d={JOURNEY_PATH} fill="none" stroke="#1c1e22" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
              <path d={JOURNEY_PATH} fill="none" stroke="#f2eadb" strokeWidth="1.5" strokeDasharray="10 14" opacity="0.34" />
              <rect x="1181" y="5082" width="38" height="14" fill="url(#chkFinish)" rx="2" />

              <path ref={journeyPathRef} d={JOURNEY_PATH} fill="none" stroke="none" />

              {checkpointPts.map((pt, idx) => {
                const isReached = idx < unlockedStops
                const isCurrent = idx === activeStop
                return (
                  <g
                    key={idx}
                    transform={`translate(${pt.x} ${pt.y})`}
                    onClick={() => {
                      if (!isReached || isDriving) return
                      const side = CHECKPOINT_TARGETS[idx]?.carScreenSide || 'left'
                      updateCameraToPoint(pt.x, pt.y, false, side === 'right' ? 0.78 : 0.22)
                      setActiveStop(idx)
                    }}
                    style={{ cursor: isReached ? 'pointer' : 'default' }}
                  >
                    {isCurrent && (
                      <circle r="22" fill="#9e1b24" opacity="0.22">
                        <animate attributeName="r" values="16;26;16" dur="1.8s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.28;0.08;0.28" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      r="13"
                      fill={isCurrent ? '#9e1b24' : isReached ? '#fbf5e9' : '#dfd2bc'}
                      stroke={isCurrent ? '#fbf5e9' : '#9e1b24'}
                      strokeWidth="2.5"
                    />
                    <text
                      y="4.5"
                      textAnchor="middle"
                      fontFamily="Barlow Condensed, sans-serif"
                      fontWeight="700"
                      fontSize="12"
                      fill={isCurrent ? '#fbf5e9' : '#322823'}
                    >
                      {idx + 1}
                    </text>
                  </g>
                )
              })}

              <g
                ref={journeyCarRef}
                transform="translate(1200 140) rotate(90)"
                onClick={handleCarTap}
                style={{ cursor: isDriving ? 'default' : 'pointer' }}
              >
                <ellipse cx="0" cy="0" rx="34" ry="14" fill="rgba(0,0,0,0.42)" />
                <image href={carUrl} x="-34" y="-13" width="68" height="26" preserveAspectRatio="xMidYMid meet" />
              </g>
            </svg>

            {activeStop === -1 && !isDriving && (
              <motion.button
                type="button"
                onClick={handleCarTap}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: [0, -3, 0] }}
                transition={{ y: { repeat: Infinity, duration: 2, ease: 'easeInOut' } }}
                style={{ left: 1242, top: 124 }}
                className="absolute px-3 py-1 rounded-full bg-[#fbf5e9]/95 border border-[#c5b193] text-xs text-[#9e1b24] font-medium cursor-pointer shadow-xs whitespace-nowrap"
              >
                Tap car to start ↓
              </motion.button>
            )}

            {stopConfigs.slice(0, 5).map((stop, idx) => {
              const isVisible = idx < unlockedStops
              const isCurrent = idx === activeStop
              const pt = checkpointPts[idx] || CHECKPOINT_TARGETS[idx]
              const isLeftSide = CHECKPOINT_TARGETS[idx].contentSide === 'left'
              const order = stackOrders[idx] || stop.photos.map((_, i) => i)

              const messageCard = (
                <div className="stationery-paper rounded-[4px] px-3.5 py-2.5 sm:px-5 sm:py-3.5 max-w-[240px] sm:max-w-[270px] shrink-0">
                  <h3 className="font-serif-display italic text-sm sm:text-lg text-[#9e1b24] m-0 leading-tight">
                    {stop.title}
                  </h3>
                  <p className="font-hand text-base sm:text-xl text-[#3a2e27] m-0 mt-1 leading-snug">
                    {stop.message}
                  </p>
                </div>
              )

              return (
                <AnimatePresence key={stop.id}>
                  {isVisible && (
                    <motion.div
                      initial={{ opacity: 0, x: isLeftSide ? -18 : 18, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        top: idx === 0 ? pt.y + 35 : pt.y,
                        ...(isLeftSide
                          ? { right: JOURNEY_W - (pt.x - (isMobile ? 28 : 72)) }
                          : { left: pt.x + (isMobile ? 28 : 56) }),
                      }}
                      className={`absolute -translate-y-1/2 w-[min(70vw,640px)] flex flex-col gap-3 ${
                        idx === 0 ? 'items-center text-center' : isLeftSide ? 'items-end text-right' : 'items-start text-left'
                      }`}
                    >
                      {/* STOP 1: Large featured photo + message card + 2 supporting photos */}
                      {idx === 0 && (
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                          {stop.photos[0] && (
                            <motion.div
                              whileHover={!isMobile ? { scale: 1.03, rotate: 0 } : undefined}
                              style={{ rotate: -2.5 }}
                              className="polaroid-frame p-2 pb-4 sm:p-2.5 sm:pb-5 rounded-[3px] w-[205px] sm:w-[290px] shrink-0"
                            >
                              <img
                                src={stop.photos[0].src}
                                alt={stop.photos[0].caption || stop.title}
                                className="block w-full h-auto object-contain rounded-[1px]"
                              />
                            </motion.div>
                          )}
                          <div className="flex flex-col items-end gap-3">
                            {messageCard}
                            <div className="flex items-center gap-2.5 sm:gap-3.5">
                              {stop.photos[1] && (
                                <motion.div
                                  whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                  style={{ rotate: -3 }}
                                  className="polaroid-frame p-1.5 pb-3 rounded-[2px] w-[135px] sm:w-[195px]"
                                >
                                  <img
                                    src={stop.photos[1].src}
                                    alt={stop.photos[1].caption || ''}
                                    className="block w-full h-auto object-contain rounded-[1px]"
                                  />
                                </motion.div>
                              )}
                              {stop.photos[2] && (
                                <motion.div
                                  whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                  style={{ rotate: 3.5 }}
                                  className="polaroid-frame p-1.5 pb-3 rounded-[2px] w-[135px] sm:w-[195px] mt-4"
                                >
                                  <img
                                    src={stop.photos[2].src}
                                    alt={stop.photos[2].caption || ''}
                                    className="block w-full h-auto object-contain rounded-[1px]"
                                  />
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* STOP 2: Interactive fanned Polaroid stack — bigger photos */}
                      {idx === 1 && (
                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                          <div className="relative w-[250px] sm:w-[340px] h-[250px] sm:h-[310px] flex items-center justify-center shrink-0">
                            {stop.photos.map((photo, pIdx) => {
                              const slotIdx = order.indexOf(pIdx)
                              const frontSlot = stop.photos.length - 1
                              const isFront = slotIdx === frontSlot
                              const spreadX = isMobile ? [-36, 34, -20, 0] : [-60, 56, -32, 0]
                              const spreadY = isMobile ? [-18, 14, 24, -4] : [-26, 20, 32, -4]
                              const slotRot = [-10, 7, -5, -1][slotIdx % 4]

                              return (
                                <motion.button
                                  key={photo.id}
                                  type="button"
                                  onClick={() => swapStackSlot(idx, slotIdx, frontSlot)}
                                  aria-label={`Swap photograph ${pIdx + 1} to front`}
                                  animate={{
                                    rotate: slotRot,
                                    x: spreadX[slotIdx % 4],
                                    y: spreadY[slotIdx % 4],
                                    scale: isFront ? 1.07 : 0.96,
                                  }}
                                  whileHover={!isMobile ? { scale: isFront ? 1.1 : 1.02, y: -10 } : undefined}
                                  whileTap={{ scale: 0.97 }}
                                  transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                                  style={{ zIndex: isFront ? 30 : 10 + slotIdx }}
                                  className={`polaroid-frame absolute w-[155px] sm:w-[210px] p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9e1b24] ${
                                    isFront ? 'printed-photo-frame-lifted' : ''
                                  }`}
                                >
                                  <img
                                    src={photo.src}
                                    alt={photo.caption || photo.title || 'Scrapbook memory'}
                                    className="block w-full h-auto object-contain rounded-[1px]"
                                  />
                                </motion.button>
                              )
                            })}
                          </div>
                          {messageCard}
                        </div>
                      )}

                      {/* STOP 3: Message card ABOVE + bigger staggered 2-photo landscape collage */}
                      {idx === 2 && (
                        <div className="flex flex-col items-end gap-3">
                          {messageCard}
                          <div className="flex items-start gap-3 sm:gap-4">
                            {stop.photos[0] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, y: -4, rotate: 0 } : undefined}
                                style={{ rotate: -3 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[175px] sm:w-[270px]"
                              >
                                <img
                                  src={stop.photos[0].src}
                                  alt={stop.photos[0].caption || ''}
                                  className="block w-full h-auto object-contain rounded-[1px]"
                                />
                              </motion.div>
                            )}
                            {stop.photos[1] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, y: -4, rotate: 0 } : undefined}
                                style={{ rotate: 3.5 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[175px] sm:w-[270px] mt-5 sm:mt-8 -ml-6 sm:-ml-4"
                              >
                                <img
                                  src={stop.photos[1].src}
                                  alt={stop.photos[1].caption || ''}
                                  className="block w-full h-auto object-contain rounded-[1px]"
                                />
                              </motion.div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* STOP 4: Bigger overlapping landscape pair on left + message card beside on right */}
                      {idx === 3 && (
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                          <div className="flex flex-col items-start shrink-0">
                            {stop.photos[0] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                style={{ rotate: -2.5 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[195px] sm:w-[285px]"
                              >
                                <img
                                  src={stop.photos[0].src}
                                  alt={stop.photos[0].caption || ''}
                                  className="block w-full h-auto object-contain rounded-[1px]"
                                />
                              </motion.div>
                            )}
                            {stop.photos[1] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                style={{ rotate: 3 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[180px] sm:w-[255px] -mt-5 ml-8 sm:ml-12 z-10"
                              >
                                <img
                                  src={stop.photos[1].src}
                                  alt={stop.photos[1].caption || ''}
                                  className="block w-full h-auto object-contain rounded-[1px]"
                                />
                              </motion.div>
                            )}
                          </div>
                          {messageCard}
                        </div>
                      )}

                      {/* STOP 5: Bigger fanned 3-strip layout */}
                      {idx === 4 && (
                        <div className="flex flex-col-reverse sm:flex-row items-center gap-4 sm:gap-6">
                          {messageCard}
                          <div className="relative w-[260px] sm:w-[350px] h-[270px] sm:h-[345px] flex items-center justify-center shrink-0">
                            {stop.photos.map((photo, pIdx) => {
                              const slotIdx = order.indexOf(pIdx)
                              const frontSlot = 1
                              const isFront = slotIdx === frontSlot
                              const spreadX = isMobile ? [-52, 0, 52] : [-82, 0, 82]
                              const spreadY = isMobile ? [14, -10, 18] : [18, -12, 22]
                              const slotRot = [-11, 0, 11][slotIdx % 3]

                              return (
                                <motion.button
                                  key={photo.id}
                                  type="button"
                                  onClick={() => swapStackSlot(idx, slotIdx, frontSlot)}
                                  aria-label={`Swap photobooth strip ${pIdx + 1} to center`}
                                  animate={{
                                    rotate: slotRot,
                                    x: spreadX[slotIdx % 3],
                                    y: spreadY[slotIdx % 3],
                                    scale: isFront ? 1.07 : 0.95,
                                  }}
                                  whileHover={!isMobile ? { scale: isFront ? 1.1 : 1.02, y: -10 } : undefined}
                                  whileTap={{ scale: 0.97 }}
                                  transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                                  style={{ zIndex: isFront ? 30 : 10 + slotIdx }}
                                  className={`polaroid-frame absolute w-[112px] sm:w-[150px] p-1.5 pb-3 sm:p-2 sm:pb-4 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9e1b24] ${
                                    isFront ? 'printed-photo-frame-lifted' : ''
                                  }`}
                                >
                                  <img
                                    src={photo.src}
                                    alt={photo.caption || photo.title || 'Finish line strip'}
                                    className="block w-full h-auto object-contain rounded-[1px]"
                                  />
                                </motion.button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              )
            })}
          </div>

          {/* Subtle scroll-down hint when car reaches the finish stop */}
          {activeStop === 5 && !isDriving && (
            <motion.button
              type="button"
              onClick={() => cakeSectionRef.current?.previousElementSibling?.scrollIntoView({ behavior: 'smooth' })}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 0.8, y: [0, 3, 0] }}
              transition={{ y: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' } }}
              className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#c5b193]/60 bg-[#fbf5e9]/80 text-[10px] tracking-wide text-[#6c5749] hover:text-[#9e1b24] absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap cursor-pointer z-20"
            >
              <span>Scroll down</span>
              <span aria-hidden="true">↓</span>
            </motion.button>
          )}

          {/* Bottom-left Previous & Bottom-right Next navigation buttons */}
          {activeStop >= 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-10 sm:bottom-12 px-4 sm:px-6 flex items-center justify-between z-25">
              <div>
                {activeStop > 0 && !isDriving && (
                  <button
                    type="button"
                    onClick={handlePrevStop}
                    className="pointer-events-auto btn-paper px-4 py-2 text-xs sm:text-sm font-medium"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Previous</span>
                  </button>
                )}
              </div>
              <div>
                {activeStop < stopConfigs.length - 1 && !isDriving && (
                  <button
                    type="button"
                    onClick={handleCarTap}
                    className="pointer-events-auto btn-paper px-4 py-2 text-xs sm:text-sm font-medium border-[#9e1b24]/45 text-[#9e1b24]"
                  >
                    <span>Next</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Full-width video placeholders section below the track */}
      {reachedLastStop && (
        <section
          aria-label="Birthday video highlights"
          className="relative w-full h-[100dvh] min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden shrink-0"
        >
          <div
            onMouseEnter={() => setVideosHovered(true)}
            onMouseLeave={() => setVideosHovered(false)}
            className="w-full overflow-hidden py-6"
          >
            <div
              className={`flex items-center gap-4 sm:gap-6 w-max video-marquee ${
                videosHovered || playingVideoId ? 'video-marquee-paused' : ''
              }`}
            >
              {[...VIDEO_PLACEHOLDERS, ...VIDEO_PLACEHOLDERS].map((vid, vIdx) => {
                const isPlaying = playingVideoId === `${vid.id}-${vIdx}`
                return (
                  <motion.button
                    key={`${vid.id}-${vIdx}`}
                    type="button"
                    onClick={() => setPlayingVideoId(isPlaying ? null : `${vid.id}-${vIdx}`)}
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative w-[68vw] sm:w-[340px] md:w-[400px] aspect-video shrink-0 rounded-[8px] bg-[#22252a] overflow-hidden cursor-pointer shadow-[0_16px_34px_-12px_rgba(30,24,20,0.45)] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#9e1b24] ${
                      isPlaying ? 'ring-2 ring-[#9e1b24]' : ''
                    }`}
                  >
                    {isPlaying ? (
                      <div className="flex flex-col items-center gap-1.5 text-[#fbf5e9]">
                        <motion.span
                          animate={{ scale: [1, 1.25, 1] }}
                          transition={{ repeat: Infinity, duration: 1.1 }}
                          className="w-3.5 h-3.5 rounded-full bg-[#dc2626]"
                        />
                        <span className="text-xs tracking-wider uppercase opacity-90">
                          Playing...
                        </span>
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#fbf5e9]/90 text-[#9e1b24] flex items-center justify-center pl-1 shadow-md text-lg">
                        ▶
                      </div>
                    )}
                    <span className="absolute bottom-2 left-3 font-hand text-base sm:text-lg text-[#fbf5e9]/90">
                      {vid.title}
                    </span>
                    <span className="absolute bottom-2.5 right-3 text-[11px] text-[#fbf5e9]/75 font-mono">
                      {vid.duration}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <p className="font-hand text-lg sm:text-xl text-[#6c5749] mt-2 m-0">
            Tap any video to play
          </p>

          <motion.button
            type="button"
            onClick={() => cakeSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.85, y: [0, 3, 0] }}
            transition={{ y: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' } }}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#c5b193]/60 bg-[#fbf5e9]/80 text-[10px] tracking-wide text-[#6c5749] hover:text-[#9e1b24] absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap cursor-pointer"
          >
            <span>Scroll down for a wish</span>
            <span aria-hidden="true">↓</span>
          </motion.button>
        </section>
      )}

      {/* Cake celebration page below the videos */}
      {reachedLastStop && (
        <section
          ref={cakeSectionRef}
          aria-label="Birthday cake celebration"
          className="relative w-full h-[100dvh] min-h-[100dvh] flex flex-col items-center justify-end pb-[10dvh] sm:pb-[12dvh] text-center px-4 overflow-hidden shrink-0"
        >
          {/* Party decorations: unified rope with fabric banderitas, twinkling fairy lights & side balloons */}
          {cakeStage !== 'unlit' && <PartyDecorations />}
          {/* F1 confetti cannons from both sides + red fireworks when candle is blown */}
          {cakeStage === 'blown' && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
              {/* Cute launching red fireworks from the bottom */}
              {RED_FIREWORKS.map((fw, fIdx) => (
                <div key={fIdx} style={{ left: fw.left, bottom: 0 }} className="absolute">
                  {/* Rocket shooting up from bottom */}
                  <motion.span
                    className="absolute bottom-0 -left-0.5 w-1 h-4 rounded-full bg-gradient-to-t from-transparent via-[#ff6b6b] to-[#fff5cc]"
                    initial={{ y: 0, opacity: 0, scaleY: 0.6 }}
                    animate={{
                      y: ['0dvh', fw.peakY],
                      opacity: [0, 1, 1, 0],
                      scaleY: [0.6, 1.3, 0.5],
                    }}
                    transition={{
                      duration: 0.75,
                      times: [0, 0.2, 0.88, 1],
                      delay: fw.delay,
                      repeat: Infinity,
                      repeatDelay: 2.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Radial explosion at peak */}
                  <div style={{ transform: `translateY(${fw.peakY})` }} className="relative">
                    {/* Inner flash */}
                    <motion.span
                      className="absolute -left-2 -top-2 w-4 h-4 rounded-full bg-[#ffd166]"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.6, 0], opacity: [0, 0.95, 0] }}
                      transition={{
                        duration: 0.45,
                        delay: fw.delay + 0.72,
                        repeat: Infinity,
                        repeatDelay: 2.7,
                      }}
                    />
                    {Array.from({ length: 14 }, (_, ray) => {
                      const deg = ray * (360 / 14)
                      const rad = (deg * Math.PI) / 180
                      const dist = 48 + (ray % 2) * 18
                      return (
                        <motion.span
                          key={ray}
                          className="absolute w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: ray % 3 === 0 ? '#ffd166' : ray % 2 === 0 ? '#ff6b6b' : '#dc2626',
                            boxShadow: '0 0 6px rgba(220, 38, 38, 0.85)',
                          }}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                          animate={{
                            x: [0, Math.cos(rad) * dist, Math.cos(rad) * (dist + 12)],
                            y: [0, Math.sin(rad) * dist, Math.sin(rad) * (dist + 12) + 22],
                            scale: [0, 1.25, 0.3],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 1.45,
                            delay: fw.delay + 0.72,
                            repeat: Infinity,
                            repeatDelay: 1.7,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Left-side F1 confetti cannon */}
              {LEFT_CANNON.map((c, i) => (
                <motion.span
                  key={`lc-${i}`}
                  className="absolute left-0 bottom-[16%]"
                  style={{
                    width: c.size,
                    height: c.size * 1.4,
                    borderRadius: i % 2 === 0 ? '999px' : '2px',
                    backgroundColor: c.color,
                  }}
                  initial={{ x: -10, y: 0, opacity: 1, rotate: 0 }}
                  animate={{
                    x: ['-10px', c.tx, c.tx],
                    y: ['0dvh', c.ty, '35dvh'],
                    rotate: [0, c.rot, c.rot * 1.6],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 3.1,
                    delay: c.delay,
                    repeat: Infinity,
                    repeatDelay: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              ))}

              {/* Right-side F1 confetti cannon */}
              {RIGHT_CANNON.map((c, i) => (
                <motion.span
                  key={`rc-${i}`}
                  className="absolute right-0 bottom-[16%]"
                  style={{
                    width: c.size,
                    height: c.size * 1.4,
                    borderRadius: i % 2 === 0 ? '999px' : '2px',
                    backgroundColor: c.color,
                  }}
                  initial={{ x: 10, y: 0, opacity: 1, rotate: 0 }}
                  animate={{
                    x: ['10px', c.tx, c.tx],
                    y: ['0dvh', c.ty, '35dvh'],
                    rotate: [0, c.rot, c.rot * 1.6],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 3.1,
                    delay: c.delay,
                    repeat: Infinity,
                    repeatDelay: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              ))}
            </div>
          )}

          {/* Subtle falling decorations while song plays */}
          {(cakeStage === 'lit' || cakeStage === 'countdown') && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
              {CONFETTI_DROP.map((c, i) => (
                <motion.span
                  key={i}
                  className="absolute top-0"
                  style={{
                    left: c.left,
                    width: c.size,
                    height: c.size * 1.4,
                    borderRadius: i % 2 === 0 ? '999px' : '2px',
                    backgroundColor: c.color,
                  }}
                  initial={{ y: -24, opacity: 0, rotate: 0 }}
                  animate={{
                    y: ['-5dvh', '105dvh'],
                    x: [0, i % 2 === 0 ? 22 : -22, 0],
                    rotate: [0, 220, 420],
                    opacity: [0, 0.85, 0.75, 0],
                  }}
                  transition={{ duration: c.dur, delay: i * 0.14, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
              {[15, 35, 65, 85].map((leftPct, i) => (
                <motion.span
                  key={`fl-${i}`}
                  className="absolute top-0"
                  style={{ left: `${leftPct}%` }}
                  initial={{ y: -32, opacity: 0 }}
                  animate={{ y: ['-5dvh', '105dvh'], rotate: [0, 180, 360], opacity: [0, 0.9, 0.7, 0] }}
                  transition={{ duration: 6.2 + i * 0.4, delay: i * 0.45, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <FlowerSticker variant={i} className="w-6 h-6" />
                </motion.span>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleLightCake}
            aria-label={cakeStage === 'unlit' ? 'Tap the cake to light the candle' : 'Birthday cake'}
            className="relative z-10 cursor-pointer bg-transparent border-0 p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e1b24] rounded-xl"
          >
            <CuteBirthdayCake
              flameState={
                cakeStage === 'blowing'
                  ? 'blowing'
                  : cakeStage === 'lit' || cakeStage === 'countdown'
                    ? 'lit'
                    : 'unlit'
              }
              showSmoke={cakeStage === 'blown'}
            />
          </button>

          {/* Fixed-height text slot so the cake never shifts or stutters across stages */}
          <div className="relative z-10 h-16 sm:h-20 flex flex-col items-center justify-start mt-1">
            {cakeStage === 'unlit' && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.85, y: [0, -3, 0] }}
                transition={{ y: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' } }}
                className="font-hand text-xl sm:text-2xl text-[#6c5749] m-0"
              >
                Tap the cake to light the candle!
              </motion.p>
            )}

            {cakeStage === 'lit' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-0.5"
              >
                <p className="font-serif-display italic text-xl sm:text-2xl text-[#9e1b24] m-0">
                  Happy Birthday!
                </p>
                <p className="font-hand text-base sm:text-lg text-[#b88435] m-0">
                  Make a wish
                </p>
              </motion.div>
            )}

            {(cakeStage === 'countdown' || cakeStage === 'blowing') && (
              <div className="flex flex-col items-center gap-0.5">
                <p className="font-hand text-lg sm:text-xl text-[#6c5749] m-0">
                  Blow the candle in
                </p>
                <span className="font-racing font-bold text-2xl sm:text-3xl text-[#9e1b24]">
                  {cakeStage === 'blowing' ? '0' : blowCount}
                </span>
              </div>
            )}

            {cakeStage === 'blown' && (
              <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45 }}
                className="font-serif-display italic font-bold text-2xl sm:text-3xl text-[#9e1b24] m-0"
              >
                Happy Birthday!
              </motion.h2>
            )}
          </div>
        </section>
      )}

      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            key="photo-pickup-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedPhotoId(null)}
            style={{ zIndex: 40 }}
            className="fixed inset-0 flex items-center justify-center p-4 bg-[#2c2119]/20 backdrop-blur-[1px]"
          >
            <motion.button
              key={selectedPhoto.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setSelectedPhotoId(null)
              }}
              aria-label="Put down Polaroid photograph"
              initial={{ opacity: 0, scale: 0.78, y: 24, rotate: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: -1 }}
              exit={{ opacity: 0, scale: 0.82, y: 18, rotate: 2 }}
              transition={{ type: 'spring', stiffness: 250, damping: 20 }}
              className="polaroid-frame printed-photo-frame-lifted relative w-[min(86vw,400px)] p-3 pb-9 sm:p-4 sm:pb-12 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e1b24]"
            >
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.caption || selectedPhoto.title || 'Selected memory'}
                className="block w-full h-auto aspect-[4/3] object-cover rounded-[1px]"
              />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
