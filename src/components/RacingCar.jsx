import { useEffect, useState } from 'react'
import { getCarImageUrl } from '../utils/assets'

/**
 * Renders the supplied F1 car PNG inside the SVG racing circuit.
 * - Loaded from /assets/f1-car.png
 * - Preserves natural image aspect ratio automatically
 * - Auto-rotates 90deg if the supplied PNG is oriented vertically (nose-up)
 * - Adds soft ground shadow and speed-reactive airflow lines behind the rear wing
 */
export default function RacingCar({ speedRatio = 0, targetLength = 122 }) {
  const carUrl = getCarImageUrl()
  const [dims, setDims] = useState({ width: targetLength, height: targetLength / 2.75, rotate: 0, loaded: true })

  useEffect(() => {
    let active = true
    const probe = new Image()
    probe.onload = () => {
      if (!active || !probe.naturalWidth || !probe.naturalHeight) return
      const nw = probe.naturalWidth
      const nh = probe.naturalHeight
      const isVertical = nh > nw
      const ratio = isVertical ? nh / nw : nw / nh
      const length = targetLength
      const thickness = length / ratio
      setDims({
        width: isVertical ? thickness : length,
        height: isVertical ? length : thickness,
        rotate: isVertical ? 90 : 0,
        loaded: true,
      })
    }
    probe.onerror = () => {
      if (active) setDims((prev) => ({ ...prev, loaded: false }))
    }
    probe.src = carUrl
    return () => {
      active = false
    }
  }, [carUrl, targetLength])

  const trailOpacity = Math.min(0.75, Math.max(0, speedRatio * 0.85))
  const trailLen = 36 + speedRatio * 46
  const halfLen = targetLength / 2
  const halfThick = (dims.rotate ? dims.width : dims.height) / 2

  return (
    <g>
      {/* Subtle ground shadow for depth on the asphalt */}
      <ellipse
        cx="-2"
        cy="5"
        rx={halfLen * 0.9}
        ry={halfThick * 0.82}
        fill="#141210"
        opacity="0.45"
      />

      {/* Dynamic speed lines behind the rear wing when moving */}
      {trailOpacity > 0.03 && (
        <g opacity={trailOpacity}>
          <line
            x1={-halfLen - trailLen * 0.85}
            y1={-halfThick * 0.45}
            x2={-halfLen + 4}
            y2={-halfThick * 0.45}
            stroke="url(#carSpeedTrail)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1={-halfLen - trailLen}
            y1="0"
            x2={-halfLen + 4}
            y2="0"
            stroke="url(#carSpeedTrail)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1={-halfLen - trailLen * 0.85}
            y1={halfThick * 0.45}
            x2={-halfLen + 4}
            y2={halfThick * 0.45}
            stroke="url(#carSpeedTrail)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Exact supplied F1 car image */}
      {dims.loaded ? (
        <g transform={dims.rotate ? `rotate(${dims.rotate})` : undefined}>
          <image
            href={carUrl}
            x={-dims.width / 2}
            y={-dims.height / 2}
            width={dims.width}
            height={dims.height}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      ) : (
        /* Graceful fallback only if f1-car.png is missing */
        <g>
          <rect x="-44" y="-14" width="88" height="28" rx="10" fill="#9e1b24" />
          <circle cx="-26" cy="-16" r="6" fill="#1e1e20" />
          <circle cx="-26" cy="16" r="6" fill="#1e1e20" />
          <circle cx="24" cy="-15" r="6" fill="#1e1e20" />
          <circle cx="24" cy="15" r="6" fill="#1e1e20" />
        </g>
      )}
    </g>
  )
}
