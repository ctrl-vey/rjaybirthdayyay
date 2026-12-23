import { motion } from 'framer-motion'
import SITE_CONFIG from '../config/content'
import { getPagePhotos } from '../utils/assets'
import { FloralCorner, FlowerSticker, TinyRacingFlag } from './Decorations'
import PhotoCard from './PhotoCard'

function FoldPanel({ initialRotateX = 0, delay = 0, origin = 'top', zIndex = 1, children }) {
  return (
    <motion.div
      className="relative"
      style={{
        transformOrigin: origin,
        transformStyle: 'preserve-3d',
        zIndex,
      }}
      initial={{ rotateX: initialRotateX }}
      animate={{ rotateX: 0 }}
      transition={{ delay, duration: 0.85, ease: [0.35, 0, 0.2, 1] }}
    >
      <div
        className="stationery-paper relative px-6 sm:px-10 py-6"
        style={{ backfaceVisibility: 'hidden' }}
      >
        {children}
      </div>
      {initialRotateX !== 0 && (
        <div
          aria-hidden="true"
          className="stationery-paper absolute inset-0"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }}
        />
      )}
    </motion.div>
  )
}

export default function BirthdayLetter({ onStartRace, onZoom }) {
  const { page2, recipientName, racingNumber } = SITE_CONFIG
  const photos = getPagePhotos(2)
  const [firstParagraph, ...remainingParagraphs] = page2.paragraphs
  const headingText = recipientName ? `${page2.heading.replace('!', '')}, ${recipientName}!` : page2.heading

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center px-2">
      {/* Unfolding cream stationery letter */}
      <motion.article
        aria-label="Birthday letter"
        className="w-full max-w-xl text-center"
        style={{ perspective: 1400 }}
        initial={{ scale: 0.88, y: -26, opacity: 0 }}
        animate={{ scale: 1, y: 0, rotate: -0.4, opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Top folded panel: vintage header + floral corners */}
        <FoldPanel initialRotateX={-172} delay={0.95} origin="bottom" zIndex={3}>
          <FloralCorner className="w-16 h-16 absolute top-1 left-1 opacity-85 pointer-events-none" />
          <FloralCorner className="w-16 h-16 absolute top-1 right-1 opacity-85 pointer-events-none" flipX />

          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#8f7a6a] mb-2">
            <TinyRacingFlag className="w-4 h-4" />
            <span>{page2.eyebrow}</span>
            <span className="font-racing font-bold text-[#9e1b24]">NO. {racingNumber}</span>
          </div>

          <h1 className="font-serif-display italic font-semibold text-4xl sm:text-5xl text-[#9e1b24] my-2">
            {headingText}
          </h1>

          <div className="flex items-center justify-center gap-3 mt-3" aria-hidden="true">
            <span className="h-px w-12 bg-[#dcccb3]" />
            <FlowerSticker variant={0} className="w-5 h-5" />
            <span className="h-px w-12 bg-[#dcccb3]" />
          </div>
        </FoldPanel>

        {/* Center anchor panel: opening message */}
        <FoldPanel initialRotateX={0} delay={0} origin="center" zIndex={1}>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.7 }}
            className="font-hand text-2xl sm:text-[1.75rem] leading-relaxed text-[#322823] m-0 py-1"
          >
            {firstParagraph}
          </motion.p>
        </FoldPanel>

        {/* Bottom folded panel: invitation + LET'S GO button */}
        <FoldPanel initialRotateX={172} delay={0.45} origin="top" zIndex={2}>
          <FloralCorner className="w-14 h-14 absolute bottom-1 left-1 opacity-75 pointer-events-none" flipY />
          <FloralCorner className="w-14 h-14 absolute bottom-1 right-1 opacity-75 pointer-events-none" flipX flipY />

          <div className="space-y-4">
            {remainingParagraphs.map((paragraph, idx) => (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.55 + idx * 0.25, duration: 0.7 }}
                className="font-hand text-2xl sm:text-[1.75rem] leading-relaxed text-[#4a3b31] m-0"
              >
                {paragraph}
              </motion.p>
            ))}

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.9, duration: 0.5 }}
              className="pt-3 pb-1"
            >
              <button type="button" className="btn-racing text-xl px-8" onClick={onStartRace}>
                <span>{page2.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </button>
            </motion.div>
          </div>
        </FoldPanel>
      </motion.article>

      {/* Page 2 Scrapbook Photo Strip from public/assets/2/ */}
      {photos.length > 0 && (
        <motion.section
          aria-label="Letter keepsake photographs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="w-full mt-12 pt-8 border-t border-[#dcccb3]/75"
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <FlowerSticker variant={1} className="w-5 h-5" />
            <p className="font-hand text-2xl text-[#6c5749] m-0">{page2.galleryHeading}</p>
            <FlowerSticker variant={2} className="w-5 h-5" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 items-start">
            {photos.map((photo, idx) => (
              <div key={photo.id} className="flex flex-col items-center gap-2">
                <PhotoCard
                  photo={photo}
                  tilt={[-2.2, 1.8, -1.5, 2.3][idx % 4]}
                  tapeVariant={idx % 2 === 1 ? 'red' : 'beige'}
                  stickerIndex={idx}
                  maxImageHeight="max-h-72"
                  onZoom={onZoom}
                  className="w-full"
                />
                {photo.message && (
                  <p className="text-xs sm:text-sm text-[#6c5749] text-center max-w-[16rem] m-0 leading-snug">
                    {photo.message}
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  )
}
