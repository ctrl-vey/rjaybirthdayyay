import { useEffect, useRef, useState } from 'react'
import AmbientBackdrop from './components/AmbientBackdrop'
import MusicToggle from './components/MusicToggle'
import EnvelopeIntro from './components/EnvelopeIntro'
import { scrapbookAudio } from './utils/audio'

export default function App() {
  const [phase, setPhase] = useState('closed') // 'closed' | 'opening' | 'revealed'
  const [musicEnabled, setMusicEnabled] = useState(false)
  const openTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current)
      scrapbookAudio.setEnabled(false)
    }
  }, [])

  const handleOpenEnvelope = () => {
    if (phase !== 'closed') return
    setPhase('opening')
    scrapbookAudio.playChime('envelope')
    openTimerRef.current = window.setTimeout(() => {
      setPhase('revealed')
    }, 2350)
  }

  const handleToggleMusic = () => {
    setMusicEnabled((prev) => {
      const next = !prev
      scrapbookAudio.setEnabled(next)
      return next
    })
  }

  return (
    <main className="relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex flex-col items-center px-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <AmbientBackdrop density="normal" />
      <div className="w-full flex-1 min-h-0 flex items-center justify-center relative z-10 overflow-hidden">
        <EnvelopeIntro phase={phase} onOpen={handleOpenEnvelope} />
      </div>
      {phase === 'revealed' && <MusicToggle enabled={musicEnabled} onToggle={handleToggleMusic} />}
    </main>
  )
}
