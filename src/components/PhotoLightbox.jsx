import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlowerSticker } from './Decorations'

export default function PhotoLightbox({ photo, onClose }) {
  useEffect(() => {
    if (!photo) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [photo, onClose])

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={photo.title || photo.caption || 'Enlarged photograph'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#241c17]/75 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="polaroid-frame relative max-w-2xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-5 rounded-[4px]"
          >
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Close enlarged photograph"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-[#f6efe2] border border-[#c5b193] text-[#4a3b31] hover:text-[#9e1b24] hover:border-[#9e1b24] cursor-pointer transition-colors"
            >
              ✕
            </button>

            <div className="bg-[#efe6d6] rounded-[2px] overflow-hidden flex items-center justify-center">
              <img
                src={photo.src}
                alt={photo.caption || photo.title || 'Enlarged memory'}
                className="max-w-full max-h-[65vh] w-auto h-auto object-contain"
              />
            </div>

            <div className="pt-4 px-1 text-center space-y-1.5">
              {photo.title && (
                <p className="font-racing uppercase tracking-widest text-xs text-[#9e1b24] m-0">
                  {photo.title}
                </p>
              )}
              {photo.caption && (
                <p className="font-hand text-3xl text-[#322823] m-0 leading-snug">
                  {photo.caption}
                </p>
              )}
              {photo.message && (
                <p className="text-sm sm:text-base text-[#6c5749] max-w-lg mx-auto m-0 leading-relaxed">
                  {photo.message}
                </p>
              )}
              <div className="flex justify-center pt-1">
                <FlowerSticker variant={photo.index || 0} className="w-6 h-6 opacity-85" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
