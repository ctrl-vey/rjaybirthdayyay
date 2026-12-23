import SITE_CONFIG from '../config/content'

export default function ProgressIndicator({ currentPage, maxVisited = 0, onNavigate }) {
  return (
    <nav
      aria-label={`Birthday journey progress: step ${currentPage + 1} of ${SITE_CONFIG.pages.length}`}
      className="relative z-20 flex items-center justify-center gap-1.5 sm:gap-2.5 px-3 py-1.5 rounded-full stationery-paper"
    >
      {SITE_CONFIG.pages.map((step, idx) => {
        const isCurrent = idx === currentPage
        const isPast = idx < currentPage
        const canJump = idx <= maxVisited || idx === 0

        return (
          <button
            key={step.id}
            type="button"
            disabled={!canJump}
            onClick={() => canJump && onNavigate(idx)}
            title={step.shortLabel}
            className={`group flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs transition-all ${
              canJump ? 'cursor-pointer' : 'cursor-default opacity-60'
            }`}
            style={{
              backgroundColor: isCurrent ? 'rgba(158, 27, 36, 0.1)' : 'transparent',
              color: isCurrent ? 'var(--red)' : isPast ? 'var(--ink)' : 'var(--brown-light)',
            }}
          >
            <span
              className="inline-block rounded-full transition-all"
              style={{
                width: isCurrent ? 18 : 7,
                height: 7,
                backgroundColor: isCurrent
                  ? 'var(--red)'
                  : isPast
                    ? 'var(--brown)'
                    : 'var(--beige-dark)',
              }}
            />
            <span className="hidden sm:inline font-medium tracking-wide">{step.shortLabel}</span>
          </button>
        )
      })}
    </nav>
  )
}
