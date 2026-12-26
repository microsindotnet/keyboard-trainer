<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import Keyboard from './components/Keyboard.vue'
import { rows } from './keyboardLayout.js'
import lessonsRaw from '../keys-lessons.txt?raw'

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

const saved = localStorage.getItem(STORAGE_KEY)
const selected = ref(lessons.includes(saved) ? saved : (lessons[0] ?? ''))
const text = ref('')
const typedIndex = ref(0)

const chars = computed(() =>
  text.value.split('').map((ch, i) => ({
    ch,
    done: i < typedIndex.value
  }))
)

watch(
  selected,
  (lesson) => {
    localStorage.setItem(STORAGE_KEY, lesson)
    text.value = generateText(lesson)
    typedIndex.value = 0
  },
  { immediate: true }
)

function onKeyDown(e) {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const expected = text.value[typedIndex.value]
  if (expected === undefined) return

  if (e.key === expected || e.code === charToCode[expected]) {
    e.preventDefault()
    typedIndex.value += 1
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onKeyDown))
</script>

<template>
  <main class="app">
    <h1>Тренажёр слепой печати</h1>
    <p class="hint">Нажмите любую клавишу — она подсветится.</p>

    <div class="lesson-text">
      <span class="line"
        ><span
          v-for="(c, i) in chars"
          :key="i"
          :class="['ch', { done: c.done }]"
          >{{ c.ch }}</span
        ></span
      >
    </div>

    <Keyboard />

    <div class="lesson-select">
      <label for="lesson">Урок</label>
      <select id="lesson" v-model="selected">
        <option value="" disabled>Выберите комбинацию</option>
        <option v-for="lesson in lessons" :key="lesson" :value="lesson">
          {{ lesson }}
        </option>
      </select>
    </div>
  </main>
</template>
