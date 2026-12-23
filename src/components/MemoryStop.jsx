import { motion } from 'framer-motion'
import PhotoCard from './PhotoCard'
import { FlowerSticker, TinyRacingFlag } from './Decorations'

/**
 * Scrapbook checkpoint reveal:
 * - Polaroid-style photo card (no text over photo, natural aspect ratio preserved)
 * - Separate vintage stationery message card beside/below it
 * - Continue button to resume the F1 car along the circuit
 */
export default function MemoryStop({
  memory,
  stopIndex,
  totalStops,
  isFinalStop,
  continueLabel,
  finalStopLabel,
  onContinue,
  onZoom,
  isReviewing = false,
}) {
  if (!memory) return null

  return (
    <motion.div
      key={memory.id}
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-4 w-full"
    >
      {/* Scrapbook Polaroid photograph */}
      <div className="w-fit max-w-xs sm:max-w-sm mx-auto">
        <PhotoCard
          photo={memory}
          tilt={[-1.8, 1.6, -1.4, 2, -1.2][stopIndex % 5]}
          tapeVariant={stopIndex % 2 === 0 ? 'beige' : 'red'}
          stickerIndex={stopIndex}
          compact
          maxImageHeight="max-h-[20dvh] sm:max-h-[30dvh]"
          onZoom={onZoom}
        />
      </div>

      {/* Separate personal message stationery card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.32 }}
        className="stationery-paper relative rounded-[4px] p-3.5 sm:p-5 text-left"
      >
        <span className="absolute -top-3 right-3 pointer-events-none">
          <FlowerSticker variant={stopIndex + 1} className="w-7 h-7" />
        </span>

        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#9e1b24] mb-1.5">
          <TinyRacingFlag className="w-4 h-4" />
          <span className="font-racing font-bold text-xs">
            CHECKPOINT {String(stopIndex + 1).padStart(2, '0')} / {String(totalStops).padStart(2, '0')}
          </span>
        </div>

        <h3 className="font-serif-display italic text-xl sm:text-2xl text-[#322823] m-0 mb-2">
          {memory.title}
        </h3>

        <p className="font-hand text-2xl leading-snug text-[#4a3b31] m-0">
          {memory.message}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-[#8f7a6a]">Tap photo to enlarge</span>
          {!isReviewing && (
            <button
              type="button"
              autoFocus
              className="btn-racing text-base px-5 py-2.5"
              onClick={onContinue}
            >
              <span>{isFinalStop ? finalStopLabel : continueLabel}</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
