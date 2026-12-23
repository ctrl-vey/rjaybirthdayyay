import { motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getCarImageUrl, getPagePhotos } from '../utils/assets'
import { FloralCorner, FlowerSticker } from './Decorations'
import PhotoCard from './PhotoCard'

export default function PitStopMessage({ onNext, onZoom }) {
  const { page4, racingNumber } = SITE_CONFIG
  const photos = getPagePhotos(4)
  const carUrl = getCarImageUrl()

  return (
    <div className="w-full h-full max-h-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center px-2 overflow-hidden">
      {/* Mini animated Pit Stop arrival strip */}
      <div className="w-full max-w-md mb-2 sm:mb-3 shrink-0">
        <div className="relative h-10 sm:h-12 rounded-full bg-[#34373c] border-2 border-[#dcccb3] shadow-inner overflow-hidden flex items-center px-4">
          <span
            aria-hidden="true"
            className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t border-dashed border-[#f6efe2]/35"
          />
          <span
            aria-hidden="true"
            className="absolute right-8 inset-y-1.5 w-20 sm:w-24 rounded-sm border border-[#e6dac4]/60 bg-[#9e1b24]/20"
          />
          <motion.img
            src={carUrl}
            alt="F1 car pulling into pit stop"
            initial={{ x: '-120%', opacity: 0.9 }}
            animate={{ x: '135%', opacity: 1 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-7 sm:h-8 w-auto object-contain drop-shadow-md"
          />
        </div>
      </div>

      {/* Animated Checkered + Racing Red Flags */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.75, duration: 0.55 }}
        className="hidden sm:flex items-center justify-center gap-12 mb-2 shrink-0"
      >
        <div className="checkered-flag wave-flag scale-75" aria-hidden="true" />
        <div className="racing-red-flag wave-flag scale-75" style={{ animationDelay: '0.35s' }} aria-hidden="true" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.4 }}
        className="font-racing uppercase tracking-[0.26em] text-xs sm:text-sm text-[#9e1b24] mb-1.5 shrink-0"
      >
        {page4.eyebrow} · #{racingNumber}
      </motion.p>

      {/* Unfolding cream stationery personal message card */}
      <motion.article
        initial={{ scaleY: 0.15, opacity: 0, rotate: -1 }}
        animate={{ scaleY: 1, opacity: 1, rotate: 0.3 }}
        transition={{ delay: 1.05, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top center' }}
        className="stationery-paper relative w-full max-w-xl rounded-[5px] px-5 sm:px-9 py-4 sm:py-6 shrink-0"
      >
        <FloralCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute top-1 left-1 opacity-85 pointer-events-none" />
        <FloralCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute top-1 right-1 opacity-85 pointer-events-none" flipX />
        <FloralCorner className="w-10 h-10 sm:w-12 sm:h-12 absolute bottom-1 left-1 opacity-75 pointer-events-none" flipY />
        <FloralCorner className="w-10 h-10 sm:w-12 sm:h-12 absolute bottom-1 right-1 opacity-75 pointer-events-none" flipX flipY />

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.45, duration: 0.55 }}
          className="font-serif-display italic text-lg sm:text-2xl text-[#322823] leading-snug m-0"
        >
          “{page4.quote}”
        </motion.h1>

        <div className="flex items-center justify-center gap-3 my-2 sm:my-3" aria-hidden="true">
          <span className="h-px w-12 bg-[#dcccb3]" />
          <FlowerSticker variant={2} className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="h-px w-12 bg-[#dcccb3]" />
        </div>

        <div className="space-y-1.5 sm:space-y-2.5">
          {page4.lines.map((line, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8 + idx * 0.45, duration: 0.6 }}
              className="font-hand text-lg sm:text-2xl leading-snug text-[#4a3b31] m-0"
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 + page4.lines.length * 0.45, duration: 0.6 }}
          className="font-serif-display italic text-xs sm:text-sm text-[#8f7a6a] mt-3 mb-0"
        >
          {page4.signature}
        </motion.p>
      </motion.article>

      {/* Compact tappable keepsake strip + CTA */}
      <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 shrink-0">
        {photos.length > 0 && (
          <div className="flex items-center justify-center gap-2.5">
            {photos.map((photo, idx) => (
              <div key={photo.id} className="w-16 sm:w-20">
                <PhotoCard
                  photo={photo}
                  tilt={[-3, 2, -2][idx % 3]}
                  tapeVariant={idx % 2 === 0 ? 'red' : 'beige'}
                  stickerIndex={idx}
                  showSticker={false}
                  compact
                  maxImageHeight="max-h-12 sm:max-h-14"
                  onZoom={onZoom}
                />
              </div>
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2, duration: 0.5 }}
        >
          <button type="button" className="btn-racing text-base sm:text-lg px-6 py-2.5" onClick={onNext}>
            <span>{page4.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
        </motion.div>
      </div>
    </div>
  )
}
