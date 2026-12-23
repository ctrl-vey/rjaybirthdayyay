import { motion, useReducedMotion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getCarImageUrl, getPagePhotos } from '../utils/assets'
import { FlowerSticker } from './Decorations'
import PhotoCard from './PhotoCard'

const CONFETTI_PIECES = [
  { left: '8%', color: '#9e1b24', delay: 0.1, dur: 6.5, size: 7, shape: 'rect' },
  { left: '19%', color: '#d4a656', delay: 1.2, dur: 7.4, size: 6, shape: 'circle' },
  { left: '31%', color: '#d99b96', delay: 0.6, dur: 6.8, size: 8, shape: 'rect' },
  { left: '46%', color: '#9e1b24', delay: 1.9, dur: 7.2, size: 6, shape: 'circle' },
  { left: '58%', color: '#c69a4b', delay: 0.3, dur: 6.9, size: 7, shape: 'rect' },
  { left: '71%', color: '#e4b8a5', delay: 1.5, dur: 7.5, size: 7, shape: 'circle' },
  { left: '83%', color: '#9e1b24', delay: 0.8, dur: 6.6, size: 8, shape: 'rect' },
  { left: '92%', color: '#d4a656', delay: 2.1, dur: 7.1, size: 6, shape: 'circle' },
]

function BirthdayCakeIllustration() {
  return (
    <svg
      viewBox="0 0 180 150"
      className="w-36 sm:w-44 h-auto"
      role="img"
      aria-label="Illustrated vintage birthday cake with glowing candle"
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
          <stop offset="0%" stopColor="#ffd782" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffba4d" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Vintage cake plate */}
      <ellipse cx="90" cy="128" rx="68" ry="11" fill="#dcccb3" />
      <ellipse cx="90" cy="126" rx="58" ry="8" fill="#fffdf8" stroke="#c5b193" strokeWidth="1.2" />

      {/* Cake base */}
      <path d="M40 76 v46 a50 11 0 0 0 100 0 V76 z" fill="url(#cakeSponge)" />
      <path d="M40 100 a50 11 0 0 0 100 0" fill="none" stroke="#fffdf8" strokeWidth="4.5" opacity="0.88" />

      {/* Red berry frosting drip */}
      <path
        d="M40 76 a50 12 0 0 1 100 0 v11 q-7 13 -14 3 t-14 8 -14 -4 -14 7 -15 -5 -15 5 -14 -11 z"
        fill="url(#cakeIcing)"
      />
      <ellipse cx="90" cy="76" rx="50" ry="12" fill="#ba2934" />

      {/* Tiny decorative cream dots on rim */}
      {[54, 72, 90, 108, 126].map((cx) => (
        <circle key={cx} cx={cx} cy="76" r="2.6" fill="#fffdf8" opacity="0.9" />
      ))}

      {/* Striped vintage candle */}
      <rect x="86" y="42" width="8" height="33" rx="2" fill="#fffdf8" stroke="#dcccb3" strokeWidth="1" />
      <path d="M86 50 l8 -4 M86 59 l8 -4 M86 68 l8 -4" stroke="#9e1b24" strokeWidth="2" />

      {/* Warm candle glow + flame */}
      <circle cx="90" cy="32" r="22" fill="url(#candleGlow)" />
      <path d="M90 21 C95 28, 95 36, 90 39 C85 36, 85 28, 90 21 Z" fill="#f5a623" />
      <path d="M90 26 C92.5 30, 92.5 34.5, 90 36.5 C87.5 34.5, 87.5 30, 90 26 Z" fill="#fff5cc" />
    </svg>
  )
}

export default function FinishLine({ onAgain, onZoom }) {
  const { page5 } = SITE_CONFIG
  const photos = getPagePhotos(5)
  const carUrl = getCarImageUrl()
  const reduced = useReducedMotion()

  return (
    <div className="relative w-full h-full max-h-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center px-2 overflow-hidden">
      {/* Subtle vintage confetti */}
      {!reduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden">
          {CONFETTI_PIECES.map((c, idx) => (
            <motion.span
              key={idx}
              className="absolute top-0"
              style={{
                left: c.left,
                width: c.size,
                height: c.shape === 'rect' ? c.size * 1.45 : c.size,
                borderRadius: c.shape === 'circle' ? '999px' : '2px',
                backgroundColor: c.color,
              }}
              initial={{ y: -20, opacity: 0, rotate: 0 }}
              animate={{
                y: [0, 200],
                x: [0, idx % 2 === 0 ? 18 : -18, 0],
                rotate: [0, 180, 360],
                opacity: [0, 0.55, 0.45, 0],
              }}
              transition={{
                duration: c.dur,
                delay: c.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      )}

      {/* Animated Checkered Flag + Floral Accent */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center justify-center gap-3 mb-2 shrink-0"
      >
        <FlowerSticker variant={0} className="w-6 h-6" />
        <div className="checkered-flag wave-flag scale-75 sm:scale-90" aria-hidden="true" />
        <FlowerSticker variant={2} className="w-6 h-6" />
      </motion.div>

      <p className="font-racing uppercase tracking-[0.26em] text-[11px] sm:text-xs text-[#8f7a6a] mb-1 shrink-0">
        {page5.eyebrow}
      </p>

      <motion.h1
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.1 }}
        className="font-serif-display italic font-bold text-3xl sm:text-5xl text-[#9e1b24] m-0 shrink-0"
      >
        {page5.heading}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="font-hand text-2xl sm:text-3xl text-[#4a3b31] mt-1 mb-3 shrink-0"
      >
        {page5.subheading}
      </motion.p>

      {/* Vintage Celebration Vignette: Birthday Cake + Supplied F1 Car on Finish Strip */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.35 }}
        className="stationery-paper rounded-[6px] px-4 sm:px-8 py-3 sm:py-4 w-full max-w-2xl flex flex-row items-center justify-center gap-4 sm:gap-8 shrink-0"
      >
        <div className="w-24 sm:w-32 shrink-0">
          <BirthdayCakeIllustration />
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="relative px-3 py-2 rounded-full bg-[#34373c] border border-[#dcccb3] shadow-inner flex items-center justify-center">
            <img
              src={carUrl}
              alt="Red Formula 1 car at the finish line"
              className="h-8 sm:h-11 w-auto object-contain drop-shadow-md"
            />
          </div>
          <p className="text-xs sm:text-sm text-[#6c5749] max-w-xs m-0 leading-snug">
            {page5.closingMessage}
          </p>
        </div>
      </motion.div>

      {/* Compact Finish-Line Photobooth Strip + Replay */}
      <div className="mt-3 sm:mt-4 flex flex-col items-center gap-2.5 shrink-0">
        {photos.length > 0 && (
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            {photos.map((photo, idx) => (
              <div key={photo.id} className="w-20 sm:w-28">
                <PhotoCard
                  photo={photo}
                  tilt={[-2.2, 1.4, 2.4][idx % 3]}
                  tapeVariant={idx % 2 === 0 ? 'beige' : 'red'}
                  stickerIndex={idx}
                  showSticker={false}
                  compact
                  maxImageHeight="max-h-20 sm:max-h-28"
                  onZoom={onZoom}
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col items-center gap-1.5">
          <button type="button" className="btn-racing text-base sm:text-lg px-7 py-2" onClick={onAgain}>
            <span>{page5.ctaLabel}</span>
          </button>
          <p className="font-hand text-xl sm:text-2xl text-[#6c5749] m-0">
            {page5.footerNote}
          </p>
        </div>
      </div>
    </div>
  )
}
