/**
 * Lightweight Web Audio controller for gentle music-box ambience, Happy Birthday song, and soft chimes.
 * Audio is OFF by default and only starts on explicit user interaction.
 */

const MELODY_NOTES = [
  { f: 392.0, d: 0.65 },
  { f: 440.0, d: 0.65 },
  { f: 493.88, d: 0.9 },
  { f: 587.33, d: 1.1 },
  { f: 523.25, d: 0.7 },
  { f: 493.88, d: 0.7 },
  { f: 440.0, d: 1.1 },
  { f: 392.0, d: 0.7 },
  { f: 329.63, d: 0.7 },
  { f: 392.0, d: 0.9 },
  { f: 493.88, d: 1.2 },
  { f: 440.0, d: 1.3 },
]

const HAPPY_BIRTHDAY_NOTES = [
  { f: 392.0, d: 0.34 },
  { f: 392.0, d: 0.24 },
  { f: 440.0, d: 0.52 },
  { f: 392.0, d: 0.52 },
  { f: 523.25, d: 0.52 },
  { f: 493.88, d: 0.95 },

  { f: 392.0, d: 0.34 },
  { f: 392.0, d: 0.24 },
  { f: 440.0, d: 0.52 },
  { f: 392.0, d: 0.52 },
  { f: 587.33, d: 0.52 },
  { f: 523.25, d: 0.95 },

  { f: 392.0, d: 0.34 },
  { f: 392.0, d: 0.24 },
  { f: 783.99, d: 0.52 },
  { f: 659.25, d: 0.52 },
  { f: 523.25, d: 0.52 },
  { f: 493.88, d: 0.52 },
  { f: 440.0, d: 0.9 },

  { f: 698.46, d: 0.34 },
  { f: 698.46, d: 0.24 },
  { f: 659.25, d: 0.52 },
  { f: 523.25, d: 0.52 },
  { f: 587.33, d: 0.52 },
  { f: 523.25, d: 1.15 },
]

class ScrapbookAudio {
  constructor() {
    this.ctx = null
    this.enabled = false
    this.timer = null
    this.step = 0
    this.songTimers = []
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
    this.playTone(note.f * 2, note.d * 0.7, 0.007, 'sine', 0.02)
    this.timer = window.setTimeout(() => this.scheduleNext(), note.d * 1000)
  }

  setEnabled(on) {
    this.enabled = Boolean(on)
    if (this.timer) {
      window.clearTimeout(this.timer)
      this.timer = null
    }
    if (!this.enabled) {
      this.stopSong()
    }
    if (this.enabled) {
      this.ensureContext()
      this.playChime('toggle')
      this.timer = window.setTimeout(() => this.scheduleNext(), 450)
    }
  }

  stopSong() {
    this.songTimers.forEach((id) => window.clearTimeout(id))
    this.songTimers = []
  }

  playHappyBirthday(onComplete) {
    this.stopSong()
    this.ensureContext()
    let offset = 0
    HAPPY_BIRTHDAY_NOTES.forEach((note) => {
      const id = window.setTimeout(() => {
        this.playTone(note.f, note.d * 1.05, 0.045, 'triangle')
        this.playTone(note.f * 2, note.d * 0.65, 0.012, 'sine', 0.015)
      }, offset * 1000)
      this.songTimers.push(id)
      offset += note.d
    })
    if (onComplete) {
      const doneId = window.setTimeout(onComplete, offset * 1000)
      this.songTimers.push(doneId)
    }
  }

  playConfettiPop() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Crisp party-popper noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.18)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1400, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)

    // Bright celebratory sparkle notes
    this.playTone(523.25, 0.35, 0.04, 'triangle', 0.02)
    this.playTone(659.25, 0.4, 0.04, 'triangle', 0.07)
    this.playTone(783.99, 0.45, 0.04, 'triangle', 0.12)
    this.playTone(1046.5, 0.65, 0.045, 'sine', 0.18)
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
