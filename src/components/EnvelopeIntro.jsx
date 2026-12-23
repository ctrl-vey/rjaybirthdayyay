import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getCarImageUrl, getPagePhotos } from '../utils/assets'
import { FlowerWaxSeal } from './Decorations'

const PEEK_SLOTS = [
  { posClass: 'top-[8%] left-[3%] sm:top-[10%] sm:left-[9%] md:left-[14%] lg:left-[19%]', rotate: -9, zIndex: 5 },
  { posClass: 'top-[8%] right-[3%] sm:top-[10%] sm:right-[9%] md:right-[14%] lg:right-[19%]', rotate: 8, zIndex: 6 },
  { posClass: 'bottom-[8%] left-[3%] sm:bottom-[10%] sm:left-[9%] md:left-[14%] lg:left-[19%]', rotate: 7, zIndex: 7 },
  { posClass: 'bottom-[8%] right-[3%] sm:bottom-[10%] sm:right-[9%] md:right-[14%] lg:right-[19%]', rotate: -8, zIndex: 8 },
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

const JOURNEY_W = 600
const JOURNEY_H = 2900
// Varied miniature vertical F1 circuit: gentle sweepers, wider hairpins, and S-chicanes
const JOURNEY_PATH =
  'M 300 45 ' +
  'C 300 135, 440 190, 440 320 ' +
  'C 440 460, 170 510, 170 660 ' +
  'C 170 810, 465 820, 465 1020 ' +
  'C 465 1170, 220 1210, 220 1360 ' +
  'C 220 1510, 430 1540, 430 1710 ' +
  'C 430 1860, 155 1890, 155 2060 ' +
  'C 155 2230, 445 2240, 445 2410 ' +
  'C 445 2560, 210 2580, 210 2720 ' +
  'C 210 2795, 300 2810, 300 2855'

const CHECKPOINT_YS = [320, 660, 1020, 1360, 1710, 2060, 2410, 2720]

export default function EnvelopeIntro({ phase = 'closed', onOpen }) {
  const { page1, page2, recipientName } = SITE_CONFIG
  const isClosed = phase === 'closed'
  const isOpening = phase === 'opening'
  const isRevealed = phase === 'revealed'
  const [selectedPhotoId, setSelectedPhotoId] = useState(null)
  const [letterStage, setLetterStage] = useState(phase === 'revealed' ? 'settled' : 'inside')
  const [failedImages, setFailedImages] = useState({})

  const peekingPhotos = useMemo(() => getPagePhotos(1).slice(0, 4), [])
  const journeyStops = useMemo(
    () => [...getPagePhotos(3), ...getPagePhotos(4), ...getPagePhotos(2).slice(0, 2)],
    [],
  )
  const carUrl = getCarImageUrl()
  const scrollBoxRef = useRef(null)
  const trackSectionRef = useRef(null)
  const journeySvgRef = useRef(null)
  const journeyPathRef = useRef(null)
  const journeyCarRef = useRef(null)
  const journeyDistRef = useRef(0)
  const stopDistancesRef = useRef([])
  const [checkpointPts, setCheckpointPts] = useState([])
  const [activeStop, setActiveStop] = useState(-1) // -1 = stationary at start
  const [isDriving, setIsDriving] = useState(false)
  const [unlockedStops, setUnlockedStops] = useState(0)

  const placeJourneyCar = useCallback((dist, followScroll = false) => {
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

    if (followScroll && scrollBoxRef.current && journeySvgRef.current && trackSectionRef.current) {
      const box = scrollBoxRef.current
      const svgHeight = journeySvgRef.current.clientHeight
      const carYInTrack = (pt.y / JOURNEY_H) * svgHeight
      const carPageY = trackSectionRef.current.offsetTop + carYInTrack
      const targetTop = Math.max(0, carPageY - box.clientHeight * 0.45)
      box.scrollTop = box.scrollTop + (targetTop - box.scrollTop) * 0.16
    }
  }, [])

  // Compute exact SVG distances for each checkpoint along the winding path
  useEffect(() => {
    if (!isRevealed) return
    const pathEl = journeyPathRef.current
    if (!pathEl) return
    const total = pathEl.getTotalLength()
    const count = Math.min(journeyStops.length, CHECKPOINT_YS.length)
    const dists = []
    const pts = []

    for (let i = 0; i < count; i++) {
      const targetY = CHECKPOINT_YS[i]
      // Binary-like scan along path to match targetY
      let bestDist = 0
      let bestDiff = Infinity
      const samples = 240
      for (let s = 0; s <= samples; s++) {
        const d = (s / samples) * total
        const p = pathEl.getPointAtLength(d)
        const diff = Math.abs(p.y - targetY)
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
    placeJourneyCar(0)
  }, [isRevealed, journeyStops.length, placeJourneyCar])

  const driveToStop = useCallback(
    (targetIdx) => {
      if (isDriving) return
      const pathEl = journeyPathRef.current
      const dists = stopDistancesRef.current
      if (!pathEl || targetIdx >= dists.length) return

      setIsDriving(true)
      animate(journeyDistRef.current, dists[targetIdx], {
        duration: 1.55,
        ease: [0.32, 0.08, 0.24, 1],
        onUpdate: (val) => {
          journeyDistRef.current = val
          placeJourneyCar(val, true)
        },
        onComplete: () => {
          setIsDriving(false)
          setActiveStop(targetIdx)
          setUnlockedStops((prev) => Math.max(prev, targetIdx + 1))
        },
      })
    },
    [isDriving, placeJourneyCar],
  )

  const handleCarTap = () => {
    if (isDriving) return
    const nextIdx = activeStop + 1
    driveToStop(nextIdx)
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
      className={`relative w-full h-full overflow-x-hidden ${
        isRevealed ? 'overflow-y-auto' : 'overflow-hidden flex items-center justify-center'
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
                ? { y: 0, scale: 1 }
                : letterStage === 'slidingOut'
                  ? { y: -160, scale: 1.03 }
                  : { y: 0, scale: selectedPhotoId ? 0.96 : 1.08 }
            }
            transition={{ duration: letterStage === 'slidingOut' ? 0.82 : 0.84, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: 'clamp(256px, 78vw, 362px)',
              aspectRatio: '360 / 232',
              zIndex: letterStage === 'settled' ? 20 : 2,
              pointerEvents: letterStage === 'settled' ? 'auto' : 'none',
            }}
            className="letter-sheet-paper absolute rounded-[3px] px-5 sm:px-7 py-4 sm:py-5 text-center flex flex-col justify-center overflow-hidden"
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

      {/* Second section: Continuous unframed vertical winding F1 track directly on cream background */}
      {isRevealed && (
        <section
          ref={trackSectionRef}
          aria-label="Vertical Formula 1 racing journey"
          className="relative w-full max-w-4xl mx-auto px-2 sm:px-6 pb-20 shrink-0"
        >
          <div className="relative w-full" style={{ aspectRatio: `${JOURNEY_W} / ${JOURNEY_H}` }}>
            {/* Narrow winding dark-gray rough asphalt SVG track */}
            <svg
              ref={journeySvgRef}
              viewBox={`0 0 ${JOURNEY_W} ${JOURNEY_H}`}
              className="w-full h-full block overflow-visible"
              role="img"
              aria-label="Winding vertical Formula 1 asphalt track"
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

              {/* Soft shadow & subtle edge blending into cream background */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#d6c6ad"
                strokeWidth="52"
                strokeLinecap="round"
                opacity="0.55"
              />
              {/* Subtle F1 red & cream kerbs */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#ebe2d1"
                strokeWidth="45"
                strokeLinecap="round"
              />
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#9e1b24"
                strokeWidth="44"
                strokeDasharray="10 12"
                opacity="0.55"
              />
              {/* Narrow dark charcoal-gray asphalt road */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#282b30"
                strokeWidth="38"
                strokeLinecap="round"
              />
              {/* Rough grainy asphalt texture overlay */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#585d66"
                strokeWidth="36"
                strokeLinecap="round"
                filter="url(#f1AsphaltGrain)"
              />
              {/* Subtle rubberized racing groove */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#1c1e22"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.45"
              />
              {/* Subtle dashed centerline */}
              <path
                d={JOURNEY_PATH}
                fill="none"
                stroke="#f2eadb"
                strokeWidth="1.5"
                strokeDasharray="10 14"
                opacity="0.34"
              />
              {/* Finish checkered strip */}
              <rect x="281" y="2848" width="38" height="14" fill="url(#chkFinish)" rx="2" />

              {/* Mathematical centerline path */}
              <path ref={journeyPathRef} d={JOURNEY_PATH} fill="none" stroke="none" />

              {/* Small checkpoint markers along the route */}
              {checkpointPts.map((pt, idx) => {
                const isReached = idx < unlockedStops
                const isCurrent = idx === activeStop
                return (
                  <g
                    key={idx}
                    transform={`translate(${pt.x} ${pt.y})`}
                    onClick={() => isReached && !isDriving && setActiveStop(idx)}
                    style={{ cursor: isReached ? 'pointer' : 'default' }}
                  >
                    {isCurrent && (
                      <circle r="20" fill="#9e1b24" opacity="0.22">
                        <animate attributeName="r" values="16;24;16" dur="1.8s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.28;0.08;0.28" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      r="12"
                      fill={isCurrent ? '#9e1b24' : isReached ? '#fbf5e9' : '#dfd2bc'}
                      stroke={isCurrent ? '#fbf5e9' : '#9e1b24'}
                      strokeWidth="2.4"
                    />
                    <text
                      y="4"
                      textAnchor="middle"
                      fontFamily="Barlow Condensed, sans-serif"
                      fontWeight="700"
                      fontSize="11"
                      fill={isCurrent ? '#fbf5e9' : '#322823'}
                    >
                      {idx + 1}
                    </text>
                  </g>
                )
              })}

              {/* Interactive F1 car on the track — stationary at start until tapped */}
              <g
                ref={journeyCarRef}
                transform="translate(300 45) rotate(90)"
                onClick={handleCarTap}
                style={{ cursor: isDriving ? 'default' : 'pointer' }}
              >
                <ellipse cx="0" cy="0" rx="34" ry="14" fill="rgba(0,0,0,0.42)" />
                <image
                  href={carUrl}
                  x="-34"
                  y="-13"
                  width="68"
                  height="26"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </svg>

            {/* Tap-to-start hint right beside the stationary car at the top */}
            {activeStop === -1 && !isDriving && (
              <motion.button
                type="button"
                onClick={handleCarTap}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: [0, -3, 0] }}
                transition={{ y: { repeat: Infinity, duration: 2, ease: 'easeInOut' } }}
                className="absolute top-[1%] left-1/2 translate-x-10 sm:translate-x-12 px-2.5 py-1 rounded-full bg-[#fbf5e9]/90 border border-[#c5b193] text-[10px] sm:text-xs text-[#9e1b24] font-medium cursor-pointer shadow-xs"
              >
                Tap car to start ↓
              </motion.button>
            )}

            {/* Alternating birthday messages & photographs revealed as car reaches each checkpoint */}
            {journeyStops.slice(0, CHECKPOINT_YS.length).map((stop, idx) => {
              const isVisible = idx < unlockedStops
              const isCurrent = idx === activeStop
              const isLeftSide = idx % 2 === 0 // Track bends right on even indices, left on odd indices
              const topPct = (CHECKPOINT_YS[idx] / JOURNEY_H) * 100

              return (
                <AnimatePresence key={stop.id}>
                  {isVisible && (
                    <motion.div
                      initial={{ opacity: 0, x: isLeftSide ? -18 : 18, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      style={{ top: `${topPct}%` }}
                      className={`absolute -translate-y-1/2 w-[42%] sm:w-[38%] flex flex-col gap-2 ${
                        isLeftSide ? 'left-1 sm:left-4 items-start text-left' : 'right-1 sm:right-4 items-end text-right'
                      }`}
                    >
                      <div className="polaroid-frame p-1.5 pb-3 sm:p-2 sm:pb-4 rounded-[2px] w-full max-w-[190px]">
                        <img
                          src={stop.src}
                          alt={stop.caption || stop.title}
                          className="block w-full h-auto max-h-28 sm:max-h-36 object-cover rounded-[1px]"
                        />
                      </div>

                      <div className="px-0.5 max-w-[230px]">
                        <h3 className="font-serif-display italic text-sm sm:text-lg text-[#9e1b24] m-0 leading-tight">
                          {stop.title}
                        </h3>
                        <p className="font-hand text-base sm:text-xl text-[#3a2e27] m-0 mt-0.5 leading-snug">
                          {stop.message}
                        </p>
                      </div>

                      {isCurrent && !isDriving && idx < Math.min(journeyStops.length, CHECKPOINT_YS.length) - 1 && (
                        <button
                          type="button"
                          onClick={handleCarTap}
                          className="btn-racing text-xs sm:text-sm px-4 py-1.5 mt-0.5"
                        >
                          <span>Next stop</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              )
            })}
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
