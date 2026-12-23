import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getCarImageUrl, getPagePhotos } from '../utils/assets'
import { FlowerWaxSeal } from './Decorations'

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
]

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
        photos: [p3[0], p3[1]].filter(Boolean),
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
        photos: [p3[2], p4[0]].filter(Boolean),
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
    ]
  }, [])
  const [stackOrders, setStackOrders] = useState({
    1: [0, 1, 2, 3],
    4: [0, 1, 2],
  })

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

  const [scrollLocked, setScrollLocked] = useState(false)
  const journeyStarted = isDriving || activeStop >= 0

  useEffect(() => {
    if (!journeyStarted) {
      setScrollLocked(false)
      return
    }
    const t = window.setTimeout(() => setScrollLocked(true), 420)
    return () => window.clearTimeout(t)
  }, [journeyStarted])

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
      const targetAnchor = side === 'right' ? 0.78 : 0.22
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
                  ? { y: 0, scale: isMobile ? 0.5 : 1 }
                  : letterStage === 'slidingOut'
                    ? { y: -160, scale: isMobile ? 0.78 : 1.03 }
                    : { y: 0, scale: selectedPhotoId ? 0.96 : isMobile ? 1 : 1.08 }
              }
              transition={{ duration: letterStage === 'slidingOut' ? 0.82 : 0.84, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex: letterStage === 'settled' ? 20 : 2,
                pointerEvents: letterStage === 'settled' ? 'auto' : 'none',
              }}
              className="letter-sheet-paper absolute w-[min(78vw,290px)] aspect-[3/4] sm:w-[362px] sm:aspect-[360/232] rounded-[3px] px-5 sm:px-7 py-5 sm:py-5 text-center flex flex-col justify-center overflow-hidden"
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

            {stopConfigs.map((stop, idx) => {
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
                  {isCurrent && !isDriving && idx < stopConfigs.length - 1 && (
                    <button
                      type="button"
                      onClick={handleCarTap}
                      className="btn-racing text-xs px-4 py-1.5 mt-2.5"
                    >
                      <span>Next stop</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  )}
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
                        top: pt.y,
                        ...(isLeftSide
                          ? { right: JOURNEY_W - (pt.x - (isMobile ? 28 : 48)) }
                          : { left: pt.x + (isMobile ? 28 : 48) }),
                      }}
                      className={`absolute -translate-y-1/2 w-[min(68vw,560px)] flex flex-col gap-3 ${
                        isLeftSide ? 'items-end text-right' : 'items-start text-left'
                      }`}
                    >
                      {/* STOP 1: Large featured photo + message card beside it + smaller supporting photo */}
                      {idx === 0 && (
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                          {stop.photos[0] && (
                            <motion.div
                              whileHover={!isMobile ? { scale: 1.03, rotate: 0 } : undefined}
                              style={{ rotate: -2.5 }}
                              className="polaroid-frame p-2 pb-4 sm:p-2.5 sm:pb-5 rounded-[3px] w-[185px] sm:w-[255px] shrink-0"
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
                            {stop.photos[1] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                style={{ rotate: 3.5 }}
                                className="polaroid-frame p-1.5 pb-3 rounded-[2px] w-[145px] sm:w-[190px]"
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

                      {/* STOP 2: Interactive fanned Polaroid stack — photos swap places on tap */}
                      {idx === 1 && (
                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                          <div className="relative w-[225px] sm:w-[300px] h-[230px] sm:h-[280px] flex items-center justify-center shrink-0">
                            {stop.photos.map((photo, pIdx) => {
                              const slotIdx = order.indexOf(pIdx)
                              const frontSlot = stop.photos.length - 1
                              const isFront = slotIdx === frontSlot
                              const spreadX = isMobile ? [-32, 30, -18, 0] : [-52, 48, -28, 0]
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
                                  className={`polaroid-frame absolute w-[135px] sm:w-[175px] p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9e1b24] ${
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

                      {/* STOP 3: Message card ABOVE + staggered 2-photo landscape collage */}
                      {idx === 2 && (
                        <div className="flex flex-col items-end gap-3">
                          {messageCard}
                          <div className="flex items-start gap-3 sm:gap-4">
                            {stop.photos[0] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, y: -4, rotate: 0 } : undefined}
                                style={{ rotate: -3 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[150px] sm:w-[225px]"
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
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[150px] sm:w-[225px] mt-5 sm:mt-8 -ml-6 sm:-ml-4"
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

                      {/* STOP 4: Overlapping landscape pair on left + message card beside on right */}
                      {idx === 3 && (
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                          <div className="flex flex-col items-start shrink-0">
                            {stop.photos[0] && (
                              <motion.div
                                whileHover={!isMobile ? { scale: 1.04, rotate: 0 } : undefined}
                                style={{ rotate: -2.5 }}
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[175px] sm:w-[240px]"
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
                                className="polaroid-frame p-1.5 pb-3.5 sm:p-2 sm:pb-4 rounded-[3px] w-[160px] sm:w-[215px] -mt-5 ml-8 sm:ml-12 z-10"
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

                      {/* STOP 5: Default fanned 3-strip layout — photos swap places when tapped */}
                      {idx === 4 && (
                        <div className="flex flex-col-reverse sm:flex-row items-center gap-4 sm:gap-6">
                          {messageCard}
                          <div className="relative w-[240px] sm:w-[310px] h-[250px] sm:h-[315px] flex items-center justify-center shrink-0">
                            {stop.photos.map((photo, pIdx) => {
                              const slotIdx = order.indexOf(pIdx)
                              const frontSlot = 1
                              const isFront = slotIdx === frontSlot
                              const spreadX = isMobile ? [-48, 0, 48] : [-72, 0, 72]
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
                                  className={`polaroid-frame absolute w-[96px] sm:w-[125px] p-1.5 pb-3 sm:p-2 sm:pb-4 rounded-[3px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9e1b24] ${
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
