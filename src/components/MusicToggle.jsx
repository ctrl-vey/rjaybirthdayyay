export default function MusicToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn background music off' : 'Turn background music on'}
      title={enabled ? 'Music on' : 'Music off'}
      className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-40 w-10 h-10 rounded-full btn-paper p-0 flex items-center justify-center backdrop-blur-xs"
    >
      <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {enabled ? (
          <>
            <path d="M8 14.5V5.5l8-1.5v9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="15" r="2" fill="currentColor" />
            <circle cx="14" cy="13.5" r="2" fill="currentColor" />
          </>
        ) : (
          <>
            <path d="M8 14.5V5.5l8-1.5v9" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
            <circle cx="6" cy="15" r="2" fill="currentColor" opacity="0.45" />
            <path d="M3 3l14 14" strokeLinecap="round" />
          </>
        )}
      </svg>
    </button>
  )
}
