import { useState } from 'react'
import { motion } from 'framer-motion'
import { FlowerSticker } from './Decorations'

/**
 * Vintage Polaroid-style scrapbook photo card.
 * - Preserves original image aspect ratio (no cropping!)
 * - Never places text over the photograph
 * - Includes washi tape, optional flower sticker, soft shadow, hover tilt, and graceful fallback
 */
export default function PhotoCard({
  photo,
  tilt = -2,
  tapeVariant = 'beige',
  stickerIndex = 0,
  showSticker = true,
  compact = false,
  maxImageHeight = 'max-h-72',
  onZoom,
  className = '',
}) {
  const [failed, setFailed] = useState(false)

  if (!photo) return null

  return (
    <motion.figure
      initial={{ opacity: 0, y: 14, rotate: tilt * 1.4, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      whileHover={{ rotate: 0, scale: 1.03, y: -3 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      className={`polaroid-frame relative m-0 rounded-[3px] select-none ${
        compact ? 'p-2 pb-3' : 'p-3 pb-4'
      } ${className}`}
    >
      {/* Washi tape at top */}
      <span
        className={`washi-tape ${tapeVariant === 'red' ? 'washi-tape-red' : ''}`}
        aria-hidden="true"
      />

      {/* Delicate flower sticker tucked onto a corner */}
      {showSticker && (
        <span
          className={`pointer-events-none absolute z-10 ${
            stickerIndex % 2 === 0 ? '-top-3 -right-3' : '-bottom-3 -left-3'
          }`}
        >
          <FlowerSticker variant={stickerIndex} className={compact ? 'w-6 h-6' : 'w-8 h-8'} />
        </span>
      )}

      {/* Image container: preserves original aspect ratio cleanly without letterboxing */}
      <button
        type="button"
        onClick={() => onZoom?.(photo)}
        aria-label={`Enlarge photograph: ${photo.caption || photo.title}`}
        className="group block w-full overflow-hidden rounded-[2px] cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b24]"
      >
        {failed ? (
          <div className="flex flex-col items-center justify-center gap-1.5 py-10 px-4 text-center text-xs text-[#7c695a] bg-[#efe6d6]">
            <FlowerSticker variant={stickerIndex} className="w-8 h-8 opacity-75" />
            <span className="font-hand text-lg">Photo waiting here</span>
            <span className="opacity-70 break-all">{photo.filename}</span>
          </div>
        ) : (
          <img
            src={photo.src}
            alt={photo.caption || photo.title || 'Scrapbook memory'}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`block w-auto max-w-full h-auto ${maxImageHeight} object-contain mx-auto rounded-[1px] transition-transform duration-300 group-hover:scale-[1.015]`}
          />
        )}
      </button>

      {/* Handwritten caption cleanly BELOW the photograph */}
      {photo.caption && (
        <figcaption
          className={`font-hand text-center leading-tight text-[#3d312a] ${
            compact ? 'text-lg pt-2' : 'text-2xl pt-2.5'
          }`}
        >
          {photo.caption}
        </figcaption>
      )}
    </motion.figure>
  )
}
