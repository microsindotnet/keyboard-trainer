export const MORSE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  0: '-----',
  1: '.----',
  2: '..---',
  3: '...--',
  4: '....-',
  5: '.....',
  6: '-....',
  7: '--...',
  8: '---..',
  9: '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  "'": '.----.',
  '!': '-.-.--',
  '/': '-..-.',
  '(': '-.--.',
  ')': '-.--.-',
  '&': '.-...',
  ':': '---...',
  ';': '-.-.-.',
  '=': '-...-',
  '+': '.-.-.',
  '-': '-....-',
  '_': '..--.-',
  '"': '.-..-.',
  '$': '...-..-',
  '@': '.--.-.'
}

export function charToMorse(ch) {
  if (ch === ' ') return '/'
  return MORSE[ch.toUpperCase()] ?? ''
}

export function textToMorse(text) {
  return text
    .split(' ')
    .map((word) =>
      [...word].map((ch) => charToMorse(ch)).filter(Boolean).join(' ')
    )
    .filter(Boolean)
    .join(' / ')
}

let audioContext = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  if (!audioContext) {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    audioContext = new Ctx()
  }
  if (audioContext.state === 'suspended') audioContext.resume()
  return audioContext
}

function scheduleTone(ctx, start, duration, freq, volume) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  const attack = Math.min(0.005, duration / 4)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.setValueAtTime(volume, start + duration - attack)
  gain.gain.linearRampToValueAtTime(0, start + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration)
}

export function playMorse(morse, options = {}) {
  if (!morse) return
  const ctx = getAudioContext()
  if (!ctx) return

  const unit = options.unit ?? 0.12
  const freq = options.freq ?? 660
  const volume = options.volume ?? 0.2

  let time = ctx.currentTime
  for (const symbol of morse) {
    if (symbol !== '.' && symbol !== '-') continue
    const duration = symbol === '-' ? unit * 3 : unit
    scheduleTone(ctx, time, duration, freq, volume)
    time += duration + unit
  }
}

export function playSymbol(ch, options) {
  playMorse(charToMorse(ch), options)
}

const INTER_SYMBOL_UNITS = 3
const INTER_WORD_UNITS = 7

export function createMorsePlayer(options = {}) {
  let unit = options.unit ?? 0.12
  const freq = options.freq ?? 660
  const volume = options.volume ?? 0.2

  let cursor = 0
  let previousKind = null

  function setUnit(value) {
    if (Number.isFinite(value) && value > 0) unit = value
  }

  function playElements(morse, start) {
    const ctx = getAudioContext()
    let time = start
    let lastEnd = start
    for (const symbol of morse) {
      if (symbol !== '.' && symbol !== '-') continue
      const duration = symbol === '-' ? unit * 3 : unit
      scheduleTone(ctx, time, duration, freq, volume)
      lastEnd = time + duration
      time += duration + unit
    }
    return lastEnd
  }

  function symbol(ch) {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime

    if (ch === ' ' || ch === '/') {
      previousKind = 'word'
      return
    }

    const morse = charToMorse(ch)
    if (!morse) return

    const gap =
      previousKind === null
        ? 0
        : (previousKind === 'word' ? INTER_WORD_UNITS : INTER_SYMBOL_UNITS) * unit

    const start = Math.max(now, cursor + gap)
    cursor = playElements(morse, start)
    previousKind = 'symbol'
  }

  return { symbol, setUnit }
}
