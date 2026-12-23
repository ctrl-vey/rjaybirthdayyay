import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getPagePhotos } from '../utils/assets'
import RacingCar from './RacingCar'
import MemoryStop from './MemoryStop'
import { FlowerSticker, TinyRacingFlag } from './Decorations'

/**
 * Winding bottom-to-top Formula 1 circuit SVG path (viewBox 0 0 860 1560).
 * Every junction uses C1-continuous tangent alignment so the car rotates smoothly
 * without sudden jumps through sweepers, hairpins, chicanes, and the upper straight.
 */
const TRACK_W = 860
const TRACK_H = 1560
const TRACK_PATH =
  'M 180 1465 ' +
  'L 560 1465 ' +
  'C 740 1465, 755 1330, 660 1265 ' +
  'S 330 1230, 210 1165 ' +
  'S 110 945, 250 925 ' +
  'S 575 940, 680 875 ' +
  'S 750 675, 620 645 ' +
  'S 305 660, 195 585 ' +
  'S 150 375, 295 360 ' +
  'S 620 390, 705 310 ' +
  'S 690 120, 540 120 ' +
  'L 190 120'

// Elevated sweeper highlight segment (Turn 7-8) for subtle elevation depth
const ELEVATED_SEGMENT = 'M 195 585 C 85 510, 150 375, 295 360 C 440 345, 620 390, 705 310'

const SECTOR_LABELS = [
  { x: 255, y: 1538, text: 'START GRID' },
  { x: 470, y: 1360, text: 'TURN 1 · SWEEPER' },
  { x: 420, y: 1065, text: 'HAIRPIN BEND' },
  { x: 430, y: 785, text: 'THE CHICANE' },
  { x: 435, y: 495, text: 'ELEVATION RISE' },
  { x: 350, y: 52, text: 'PIT ENTRY · FINISH' },
]

const FLORAL_ACCENTS = [
  { x: 78, y: 1340, v: 0, s: 28 },
  { x: 780, y: 1120, v: 1, s: 26 },
  { x: 72, y: 785, v: 2, s: 24 },
  { x: 775, y: 495, v: 0, s: 28 },
  { x: 86, y: 240, v: 1, s: 26 },
]

function RoadStroke({ width, stroke, ...rest }) {
  return (
    <path
      d={TRACK_PATH}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    />
  )
}

export default function RacingTrack({ onFinish, onZoom, onChime }) {
  const { page3, racingNumber } = SITE_CONFIG
  const memories = useMemo(() => getPagePhotos(3), [])

  const pathRef = useRef(null)
  const carGroupRef = useRef(null)
  const scrollBoxRef = useRef(null)
  const memoryPanelRef = useRef(null)
  const distanceRef = useRef(0)
  const stopsDistRef = useRef([])

  const [checkpointCoords, setCheckpointCoords] = useState([])
  const [segmentIndex, setSegmentIndex] = useState(0)
  const [parked, setParked] = useState(false)
  const [reviewIndex, setReviewIndex] = useState(null)
  const [kmh, setKmh] = useState(0)
  const [unlockedCount, setUnlockedCount] = useState(0)
  const [isReady, setIsReady] = useState(false)

  // Position car on SVG path with smooth tangent rotation and follow-cam vertical scroll
  const placeCar = useCallback((dist, instantScroll = false) => {
    const pathEl = pathRef.current
    const carEl = carGroupRef.current
    if (!pathEl || !carEl) return

    const total = pathEl.getTotalLength()
    const clamped = Math.max(0, Math.min(dist, total))
    const pt = pathEl.getPointAtLength(clamped)
    const ahead = pathEl.getPointAtLength(Math.min(clamped + 6, total))
    const behind = pathEl.getPointAtLength(Math.max(clamped - 6, 0))
    const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI

    carEl.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${angle})`)

    const box = scrollBoxRef.current
    if (box) {
      const targetTop = (pt.y / TRACK_H) * box.scrollHeight - box.clientHeight * 0.52
      const maxScroll = Math.max(0, box.scrollHeight - box.clientHeight)
      const nextTop = Math.max(0, Math.min(targetTop, maxScroll))
      if (instantScroll) {
        box.scrollTop = nextTop
      } else {
        box.scrollTop = box.scrollTop + (nextTop - box.scrollTop) * 0.18
      }
    }
  }, [])

  // Compute checkpoint positions along the winding path on mount
  useEffect(() => {
    const pathEl = pathRef.current
    if (!pathEl) return
    const total = pathEl.getTotalLength()

    // Distribute checkpoints evenly from 18% to 84% of the winding circuit,
    // leaving a nice launch straight at the bottom and final climb to the upper pit entry
    const count = memories.length
    const stopDistances =
      count === 0
        ? [total]
        : memories
            .map((_, idx) => {
              const frac = count === 1 ? 0.52 : 0.18 + (idx / (count - 1)) * 0.66
              return total * frac
            })
            .concat(total)

    stopsDistRef.current = stopDistances
    setCheckpointCoords(
      stopDistances.slice(0, count).map((d) => {
        const p = pathEl.getPointAtLength(d)
        return { x: p.x, y: p.y }
      })
    )

    distanceRef.current = 0
    placeCar(0, true)
    setIsReady(true)
  }, [memories, placeCar])

  // Drive smoothly from current distance to next checkpoint (or upper finish)
  useEffect(() => {
    if (!isReady || parked) return
    const stops = stopsDistRef.current
    if (!stops.length || segmentIndex >= stops.length) return

    const from = distanceRef.current
    const to = stops[segmentIndex]
    const span = Math.max(1, to - from)
    // Smooth, unhurried pace so the visitor enjoys watching the car navigate the turns
    const duration = Math.min(4.2, Math.max(1.8, span / 340 + 0.85))

    const controls = animate(from, to, {
      duration,
      ease: [0.42, 0, 0.28, 1],
      onUpdate: (val) => {
        distanceRef.current = val
        placeCar(val, false)
        const progress = (val - from) / span
        const speedCurve = Math.sin(Math.PI * Math.max(0, Math.min(1, progress)))
        setKmh(Math.round(speedCurve * 295))
      },
      onComplete: () => {
        setKmh(0)
        distanceRef.current = to
        placeCar(to, false)
        onChime?.(segmentIndex === memories.length ? 'finish' : 'checkpoint')

        if (segmentIndex >= memories.length) {
          // Car reached the upper Pit Entry -> transition smoothly to Page 4
          window.setTimeout(() => onFinish?.(), 550)
        } else {
          setUnlockedCount((prev) => Math.max(prev, segmentIndex + 1))
          setReviewIndex(null)
          setParked(true)
        }
      },
    })

    return () => controls.stop()
  }, [isReady, parked, segmentIndex, memories.length, placeCar, onFinish, onChime])

  const handleContinue = () => {
    setReviewIndex(null)
    setParked(false)
    setSegmentIndex((prev) => prev + 1)
  }

  const activeDisplayIndex = reviewIndex !== null ? reviewIndex : parked ? segmentIndex : null
  const activeMemory = activeDisplayIndex !== null ? memories[activeDisplayIndex] : null
  const completedStops = Math.min(unlockedCount, memories.length)
  const progressPercent = memories.length
    ? Math.round((completedStops / memories.length) * 100)
    : 100

  return (
    <div className="w-full h-full max-h-full max-w-6xl mx-auto px-2 sm:px-4 flex flex-col justify-center overflow-hidden">
      {/* Circuit header & vintage telemetry bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-2 sm:mb-3 shrink-0">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#8f7a6a]">
            <TinyRacingFlag className="w-4 h-4" />
            <span>{page3.eyebrow}</span>
            <span className="font-racing font-bold text-[#9e1b24]">#{racingNumber}</span>
          </div>
          <h1 className="font-serif-display italic text-xl sm:text-3xl text-[#322823] m-0 mt-0.5">
            {page3.heading}
          </h1>
        </div>

        {/* Compact vintage telemetry strip */}
        <div className="stationery-paper rounded-full px-4 py-1 flex items-center gap-4 text-xs sm:text-sm self-start sm:self-auto">
          <div className="flex items-center gap-1.5">
            <span className="uppercase tracking-wider text-[10px] text-[#8f7a6a]">Stops</span>
            <span className="font-racing font-bold text-base text-[#9e1b24]">
              {completedStops}/{memories.length}
            </span>
          </div>
          <div className="w-20 sm:w-28 h-1.5 rounded-full bg-[#e6dac4] overflow-hidden">
            <div
              className="h-full bg-[#9e1b24] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="font-racing font-bold text-base tabular-nums text-[#322823] w-20 text-right">
            {kmh} <span className="text-xs font-normal text-[#6c5749]">km/h</span>
          </div>
        </div>
      </div>

      {/* Responsive two-column layout: Winding Circuit + Scrapbook Memory Stop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-center flex-1 min-h-0">
        {/* LEFT / MAIN: Winding Bottom-to-Top SVG Circuit */}
        <div className="lg:col-span-7 xl:col-span-7">
          <div className="stationery-paper rounded-[6px] p-2 sm:p-3 relative">
            <div
              ref={scrollBoxRef}
              className="track-scroll overflow-y-auto overflow-x-hidden rounded-[4px] border border-[#d6c4a5]/80 relative h-[32dvh] lg:h-[clamp(320px,64dvh,580px)]"
              style={{ backgroundColor: '#efe6d5' }}
            >
              <svg
                viewBox={`0 0 ${TRACK_W} ${TRACK_H}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Winding Formula 1 memory racing circuit from bottom start grid to upper pit stop"
              >
                <defs>
                  {/* Warm parchment texture over the circuit grounds */}
                  <filter id="parchmentGrain" x="0%" y="0%" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
                    <feColorMatrix
                      values="0 0 0 0 .42 0 0 0 0 .34 0 0 0 0 .25 0 0 0 .08 0"
                    />
                  </filter>

                  {/* Rough asphalt grain pattern */}
                  <pattern id="asphaltGrain" width="48" height="48" patternUnits="userSpaceOnUse">
                    <rect width="48" height="48" fill="#35383d" />
                    <circle cx="6" cy="8" r="1" fill="#494d54" opacity="0.55" />
                    <circle cx="19" cy="14" r="1.2" fill="#23262a" opacity="0.65" />
                    <circle cx="34" cy="7" r="0.9" fill="#52565e" opacity="0.45" />
                    <circle cx="42" cy="22" r="1.1" fill="#24272b" opacity="0.6" />
                    <circle cx="12" cy="31" r="1.2" fill="#4c5058" opacity="0.5" />
                    <circle cx="28" cy="36" r="1" fill="#202226" opacity="0.7" />
                    <circle cx="41" cy="43" r="1.1" fill="#4f535b" opacity="0.45" />
                    <circle cx="5" cy="44" r="0.9" fill="#212327" opacity="0.6" />
                  </pattern>

                  {/* Soft drop shadow for track elevation & depth */}
                  <filter id="trackSoftShadow" x="-10%" y="-5%" width="120%" height="115%">
                    <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#3b2c20" floodOpacity="0.28" />
                  </filter>

                  {/* Stronger shadow for elevated Turn 7-8 sweeper */}
                  <filter id="elevationShadow" x="-15%" y="-15%" width="130%" height="130%">
                    <feDropShadow dx="0" dy="15" stdDeviation="11" floodColor="#2d2118" floodOpacity="0.34" />
                  </filter>

                  {/* Checkered start/finish pattern */}
                  <pattern id="chkTrack" width="14" height="14" patternUnits="userSpaceOnUse">
                    <rect width="14" height="14" fill="#fbf5e9" />
                    <rect width="7" height="7" fill="#222326" />
                    <rect x="7" y="7" width="7" height="7" fill="#222326" />
                  </pattern>

                  {/* Car speed-trail gradient */}
                  <linearGradient id="carSpeedTrail" gradientUnits="userSpaceOnUse" x1="-135" x2="-55">
                    <stop offset="0%" stopColor="#fffdf8" stopOpacity="0" />
                    <stop offset="100%" stopColor="#fffdf8" stopOpacity="0.75" />
                  </linearGradient>
                </defs>

                {/* Vintage parchment circuit map background */}
                <rect width={TRACK_W} height={TRACK_H} fill="#efe6d5" />
                <rect width={TRACK_W} height={TRACK_H} filter="url(#parchmentGrain)" opacity="0.85" />

                {/* Subtle topographic / vintage map contour rings */}
                <g fill="none" stroke="#d9cab1" strokeWidth="1.2" opacity="0.55">
                  <ellipse cx="430" cy="420" rx="340" ry="190" strokeDasharray="6 8" />
                  <ellipse cx="430" cy="1080" rx="350" ry="220" strokeDasharray="6 8" />
                </g>

                {/* Delicate botanical flowers around the map perimeter */}
                {FLORAL_ACCENTS.map((f, i) => (
                  <g key={i} transform={`translate(${f.x} ${f.y})`}>
                    <g transform={`scale(${f.s / 40})`}>
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse
                          key={deg}
                          cx="0"
                          cy="-8.5"
                          rx="5"
                          ry="7.5"
                          transform={`rotate(${deg})`}
                          fill={f.v === 0 ? '#dca39e' : f.v === 1 ? '#e4bda9' : '#ce8588'}
                          opacity="0.72"
                        />
                      ))}
                      <circle r="4" fill="#c69a4b" opacity="0.85" />
                    </g>
                  </g>
                ))}

                {/* Track runoff shoulder + soft drop shadow */}
                <g filter="url(#trackSoftShadow)">
                  <RoadStroke width={104} stroke="#d5c6ae" />
                </g>

                {/* Elevated segment extra depth cue */}
                <path
                  d={ELEVATED_SEGMENT}
                  fill="none"
                  stroke="#cbba9e"
                  strokeWidth={102}
                  strokeLinecap="round"
                  filter="url(#elevationShadow)"
                  opacity="0.75"
                />

                {/* Vintage racing red & cream kerbs */}
                <RoadStroke width={90} stroke="#fbf5e9" />
                <RoadStroke width={90} stroke="#9e1b24" strokeDasharray="18 18" />

                {/* Outer white track boundary lines */}
                <RoadStroke width={78} stroke="#f3eadb" />

                {/* Dark textured F1 asphalt surface */}
                <RoadStroke width={72} stroke="url(#asphaltGrain)" />

                {/* Darker rubberized racing groove */}
                <RoadStroke width={34} stroke="#232529" opacity="0.45" />

                {/* Faded white dashed track centerline markings */}
                <RoadStroke
                  width={2.2}
                  stroke="#f6efe2"
                  strokeDasharray="15 20"
                  opacity="0.38"
                />

                {/* Subtle braking-zone rubber tire marks into corners */}
                <g fill="none" stroke="#18191c" strokeWidth="4" strokeLinecap="round" opacity="0.48">
                  <path d="M 655 1440 Q 715 1405 695 1310" />
                  <path d="M 165 1135 Q 112 1045 162 965" />
                  <path d="M 712 835 Q 755 750 680 675" />
                  <path d="M 155 545 Q 125 450 205 390" />
                  <path d="M 720 275 Q 735 170 635 132" />
                </g>

                {/* Checkered START LINE & Starting Grid Boxes at the BOTTOM */}
                <rect x="335" y="1429" width="18" height="72" fill="url(#chkTrack)" />
                {[0, 1, 2].map((gIdx) => (
                  <path
                    key={gIdx}
                    d={`M ${205 + gIdx * 34} ${gIdx % 2 === 0 ? 1442 : 1470} h 18 v 18 h -18`}
                    fill="none"
                    stroke="#f6efe2"
                    strokeWidth="2.4"
                    opacity="0.7"
                  />
                ))}

                {/* Checkered PIT ENTRY / FINISH BANNER at the TOP */}
                <rect x="260" y="84" width="20" height="72" fill="url(#chkTrack)" />

                {/* Vintage circuit sector labels */}
                <g
                  fontFamily="Barlow Condensed, sans-serif"
                  fontStyle="italic"
                  fontWeight="700"
                  fontSize="20"
                  letterSpacing="2"
                  fill="#6c5749"
                  opacity="0.88"
                >
                  {SECTOR_LABELS.map((lbl) => (
                    <text key={lbl.text} x={lbl.x} y={lbl.y} textAnchor="middle">
                      {lbl.text}
                    </text>
                  ))}
                </g>

                {/* Invisible mathematical centerline path used by the car */}
                <path ref={pathRef} d={TRACK_PATH} fill="none" stroke="none" />

                {/* Numbered Memory Checkpoint Markers */}
                {checkpointCoords.map((pt, idx) => {
                  const isUnlocked = idx < unlockedCount
                  const isCurrent = activeDisplayIndex === idx
                  return (
                    <g
                      key={idx}
                      transform={`translate(${pt.x} ${pt.y})`}
                      onClick={() => isUnlocked && setReviewIndex(idx)}
                      style={{ cursor: isUnlocked ? 'pointer' : 'default' }}
                    >
                      {/* Subtle glowing pulse on active checkpoint */}
                      {isCurrent && (
                        <circle r="30" fill="#9e1b24" opacity="0.22">
                          <animate
                            attributeName="r"
                            values="24;34;24"
                            dur="1.8s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.28;0.08;0.28"
                            dur="1.8s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}
                      {/* Track-edge checkpoint ring */}
                      <circle
                        r="19"
                        fill={isCurrent ? '#9e1b24' : isUnlocked ? '#fbf5e9' : '#e5d8c1'}
                        stroke={isCurrent ? '#fbf5e9' : '#9e1b24'}
                        strokeWidth="3"
                      />
                      <text
                        y="6"
                        textAnchor="middle"
                        fontFamily="Barlow Condensed, sans-serif"
                        fontWeight="700"
                        fontSize="17"
                        fill={isCurrent ? '#fbf5e9' : '#322823'}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </text>
                    </g>
                  )
                })}

                {/* Animated F1 Car following the exact SVG path */}
                <g ref={carGroupRef}>
                  <RacingCar speedRatio={kmh / 295} targetLength={120} />
                </g>
              </svg>
            </div>

            {/* Subtle legend under the track */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2.5 pr-24 sm:pr-2 text-xs text-[#6c5749]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9e1b24] inline-block" />
                {parked ? 'Paused at checkpoint' : 'Driving upward along the circuit'}
              </span>
              {unlockedCount > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-[#8f7a6a]">Revisit stop:</span>
                  {Array.from({ length: unlockedCount }, (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReviewIndex(idx === segmentIndex && parked ? null : idx)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-racing font-bold cursor-pointer border transition-colors ${
                        activeDisplayIndex === idx
                          ? 'bg-[#9e1b24] text-[#fffdf8] border-[#9e1b24]'
                          : 'bg-[#fbf5e9] text-[#4a3b31] border-[#d6c4a5] hover:border-[#9e1b24]'
                      }`}
                    >
                      #{idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Scrapbook Memory Stop Reveal Area */}
        <div ref={memoryPanelRef} className="lg:col-span-5 xl:col-span-5 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {activeMemory ? (
              <MemoryStop
                key={activeMemory.id}
                memory={activeMemory}
                stopIndex={activeDisplayIndex}
                totalStops={memories.length}
                isFinalStop={activeDisplayIndex === memories.length - 1}
                continueLabel={page3.continueLabel}
                finalStopLabel={page3.finalStopLabel}
                onContinue={handleContinue}
                onZoom={onZoom}
                isReviewing={reviewIndex !== null && (!parked || reviewIndex !== segmentIndex)}
              />
            ) : (
              <motion.div
                key="driving-status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="stationery-paper rounded-[6px] p-6 sm:p-8 text-center space-y-4"
              >
                <div className="flex justify-center">
                  <FlowerSticker variant={segmentIndex} className="w-10 h-10" />
                </div>
                <p className="font-racing uppercase tracking-[0.22em] text-xs text-[#9e1b24] m-0">
                  {segmentIndex >= memories.length
                    ? 'APPROACHING PIT ENTRY'
                    : `EN ROUTE TO STOP ${String(segmentIndex + 1).padStart(2, '0')}`}
                </p>
                <h2 className="font-serif-display italic text-2xl text-[#322823] m-0">
                  {segmentIndex >= memories.length
                    ? 'Final bend to the Pit Stop...'
                    : 'Following the track...'}
                </h2>
                <p className="font-hand text-2xl text-[#6c5749] m-0 leading-snug">
                  {page3.subheading}
                </p>
                {memories.length === 0 && (
                  <button type="button" className="btn-racing mt-2" onClick={onFinish}>
                    Continue to Pit Stop →
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
