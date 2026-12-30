<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import Keyboard from './components/Keyboard.vue'
import Hands from './components/Hands.vue'
import MorseTables from './components/MorseTables.vue'
import { rows } from './keyboardLayout.js'
import { codeToFinger } from './fingers.js'
import { createMorsePlayer } from './morse.js'
import lessonsRaw from '../keys-lessons.txt?raw'

const SPEED_STORAGE_KEY = 'keyboard-trainer:speed'
const DEFAULT_SPEED = 60

function loadSavedSpeed() {
  const value = Number(localStorage.getItem(SPEED_STORAGE_KEY))
  return Number.isInteger(value) && value > 0 ? value : DEFAULT_SPEED
}

const speed = ref(loadSavedSpeed())
const speedValue = computed(() => {
  const n = Number(speed.value)
  return Number.isFinite(n) && n > 0 ? n : 0
})
const wpm = computed(() => Math.round(speedValue.value / 5))
const morseUnit = computed(() =>
  speedValue.value > 0 ? 6 / speedValue.value : 0.1
)

const charToCode = { ' ': 'Space' }
for (const row of rows) {
  for (const key of row) {
    for (const label of [key.label, key.alt]) {
      if (!label || label.length !== 1) continue
      charToCode[label] = key.code
      if (/[a-z]/i.test(label)) {
        charToCode[label.toLowerCase()] = key.code
        charToCode[label.toUpperCase()] = key.code
      }
    }
  }
}

const STORAGE_KEY = 'keyboard-trainer:lesson'
const DEFAULT_SYMBOLS_IN_LESSON = 100

let symbolsInLesson = DEFAULT_SYMBOLS_IN_LESSON
const lessons = []
for (const raw of lessonsRaw.split(/\r?\n/)) {
  const line = raw.trim()
  if (!line || line.startsWith('#') || /^\[.*\]$/.test(line)) continue

  const param = line.match(/^symbols_in_lesson\s*[=:]\s*(\d+)$/i)
  if (param) {
    symbolsInLesson = parseInt(param[1], 10)
    continue
  }

  lessons.push(line)
}

function lessonSymbols(lesson) {
  const sep = lesson.indexOf(': ')
  const text = sep === -1 ? lesson : lesson.slice(sep + 2)
  const symbols = []
  for (const ch of text) {
    if (ch !== ' ' && !symbols.includes(ch)) symbols.push(ch)
  }
  return symbols
}

function generateText(lesson) {
  const symbols = lessonSymbols(lesson)
  if (symbols.length === 0) return ''

  const words = []
  let count = 0
  while (count < symbolsInLesson) {
    const remaining = symbolsInLesson - count
    const length = Math.min(remaining, 2 + Math.floor(Math.random() * 4))
    let word = ''
    for (let i = 0; i < length; i++) {
      word += symbols[Math.floor(Math.random() * symbols.length)]
    }
    words.push(word)
    count += length
  }
  return words.join(' ')
}

const MORSE_STORAGE_KEY = 'keyboard-trainer:morse'
const morsePlayer = createMorsePlayer({ unit: morseUnit.value })

watch(morseUnit, (value) => morsePlayer.setUnit(value))
watch(speed, (value) => {
  localStorage.setItem(SPEED_STORAGE_KEY, String(value))
})

const saved = localStorage.getItem(STORAGE_KEY)
const selected = ref(lessons.includes(saved) ? saved : (lessons[0] ?? ''))
const text = ref('')
const typedIndex = ref(0)
const errors = ref(0)
const morseEnabled = ref(localStorage.getItem(MORSE_STORAGE_KEY) === 'true')
const lessonSelect = ref(null)

const showTables = ref(window.location.hash === '#tables')
function onHashChange() {
  showTables.value = window.location.hash === '#tables'
}

watch(morseEnabled, (value) => {
  localStorage.setItem(MORSE_STORAGE_KEY, String(value))
})

const lessonKeys = computed(() => {
  const codes = new Set()
  for (const ch of lessonSymbols(selected.value)) {
    const code = charToCode[ch]
    if (code) codes.add(code)
  }
  return codes
})

const doneText = computed(() => text.value.slice(0, typedIndex.value))
const restText = computed(() => text.value.slice(typedIndex.value))
const activeFingers = computed(() => {
  const expected = text.value[typedIndex.value]
  if (expected === undefined) return []
  const code = charToCode[expected]
  if (!code) return []
  const finger = codeToFinger[code]
  if (!finger) return []
  return Array.isArray(finger) ? finger : [finger]
})
const completed = computed(
  () => text.value.length > 0 && typedIndex.value >= text.value.length
)
const symbolsCount = computed(
  () => [...text.value].filter((ch) => ch !== ' ').length
)
const spacesCount = computed(
  () => [...text.value].filter((ch) => ch === ' ').length
)

watch(
  selected,
  (lesson) => {
    localStorage.setItem(STORAGE_KEY, lesson)
    text.value = generateText(lesson)
    typedIndex.value = 0
    errors.value = 0
    lessonSelect.value?.blur()
  },
  { immediate: true }
)

function onKeyDown(e) {
  if (showTables.value) return
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const expected = text.value[typedIndex.value]
  if (expected === undefined) return

  if (e.key === expected || e.code === charToCode[expected]) {
    e.preventDefault()
    typedIndex.value += 1
    if (morseEnabled.value) morsePlayer.symbol(expected)
  } else if (e.key.length === 1) {
    errors.value += 1
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('hashchange', onHashChange)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
  <MorseTables v-if="showTables" />
  <main v-else class="app">
    <h1>Тренажёр слепой печати</h1>
    <p class="hint">Нажмите любую клавишу — она подсветится.</p>

    <div class="lesson-text">
      <span class="line"><span class="done">{{ doneText }}</span>{{ restText }}</span>
    </div>

    <Hands :active="activeFingers" />

    <Keyboard :highlighted="lessonKeys" />

    <div class="lesson-select">
      <label for="lesson">Урок</label>
      <select id="lesson" ref="lessonSelect" v-model="selected">
        <option value="" disabled>Выберите комбинацию</option>
        <option v-for="lesson in lessons" :key="lesson" :value="lesson">
          {{ lesson }}
        </option>
      </select>
    </div>

    <div class="lesson-morse">
      <label>
        <input type="checkbox" v-model="morseEnabled" />
        Генерировать код Морзе
      </label>
      <label v-if="morseEnabled" class="lesson-speed">
        Скорость
        <input type="number" v-model.number="speed" min="1" step="1" />
        сим./мин. ({{ wpm }} WPM)
      </label>
      <a v-if="morseEnabled" class="link-button" href="#tables">
        Справочник напевов
      </a>
    </div>

    <div v-if="completed" class="lesson-stats">
      Символов {{ symbolsCount }}, пробелов {{ spacesCount }}, ошибок ввода {{ errors }}
    </div>
  </main>
</template>
