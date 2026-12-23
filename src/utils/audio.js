/**
 * Lightweight Web Audio controller for gentle music-box ambience and soft chimes.
 * Audio is OFF by default and only starts on explicit user interaction.
 */

const MELODY_NOTES = [
  // Gentle waltz-like warm major pentatonic / birthday-inspired music-box notes (Hz)
  { f: 392.0, d: 0.65 }, // G4
  { f: 440.0, d: 0.65 }, // A4
  { f: 493.88, d: 0.9 }, // B4
  { f: 587.33, d: 1.1 }, // D5
  { f: 523.25, d: 0.7 }, // C5
  { f: 493.88, d: 0.7 }, // B4
  { f: 440.0, d: 1.1 }, // A4
  { f: 392.0, d: 0.7 }, // G4
  { f: 329.63, d: 0.7 }, // E4
  { f: 392.0, d: 0.9 }, // G4
  { f: 493.88, d: 1.2 }, // B4
  { f: 440.0, d: 1.3 }, // A4
]

class ScrapbookAudio {
  constructor() {
    this.ctx = null
    this.enabled = false
    this.timer = null
    this.step = 0
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) this.ctx = new AudioCtx()
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  playTone(freq, duration = 0.5, volume = 0.035, type = 'sine', delay = 0) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  scheduleNext() {
    if (!this.enabled) return
    const note = MELODY_NOTES[this.step % MELODY_NOTES.length]
    this.step += 1
    this.playTone(note.f, note.d * 1.15, 0.022, 'triangle')
    // Subtle soft harmonic shimmer
    this.playTone(note.f * 2, note.d * 0.7, 0.007, 'sine', 0.02)
    this.timer = window.setTimeout(() => this.scheduleNext(), note.d * 1000)
  }

  setEnabled(on) {
    this.enabled = Boolean(on)
    if (this.timer) {
      window.clearTimeout(this.timer)
      this.timer = null
    }
    if (this.enabled) {
      this.ensureContext()
      this.playChime('toggle')
      this.timer = window.setTimeout(() => this.scheduleNext(), 450)
    }
  }

  playChime(kind = 'checkpoint') {
    if (!this.enabled) return
    if (kind === 'envelope') {
      this.playTone(523.25, 0.35, 0.04, 'triangle', 0)
      this.playTone(659.25, 0.45, 0.04, 'triangle', 0.1)
      this.playTone(783.99, 0.6, 0.035, 'sine', 0.2)
    } else if (kind === 'finish') {
      this.playTone(523.25, 0.35, 0.04, 'triangle', 0)
      this.playTone(659.25, 0.35, 0.04, 'triangle', 0.1)
      this.playTone(783.99, 0.4, 0.04, 'triangle', 0.2)
      this.playTone(1046.5, 0.7, 0.04, 'sine', 0.32)
    } else {
      this.playTone(587.33, 0.28, 0.035, 'triangle', 0)
      this.playTone(783.99, 0.4, 0.03, 'sine', 0.08)
    }
  }
}

export const scrapbookAudio = new ScrapbookAudio()
