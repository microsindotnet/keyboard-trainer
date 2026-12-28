<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { rows } from '../keyboardLayout.js'

defineProps({
  highlighted: {
    type: Set,
    default: () => new Set()
  }
})

const pressed = ref(new Set())

function onKeyDown(e) {
  pressed.value.add(e.code)
}
function onKeyUp(e) {
  pressed.value.delete(e.code)
}
function onBlur() {
  pressed.value.clear()
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', onBlur)
})
</script>

<template>
  <div class="keyboard">
    <div v-for="(row, ri) in rows" :key="ri" class="keyboard-row">
      <div
        v-for="key in row"
        :key="key.code"
        class="key"
        :class="{
          mod: key.mod,
          home: key.home,
          bump: key.bump,
          highlighted: highlighted.has(key.code),
          pressed: pressed.has(key.code)
        }"
        :style="{ flexGrow: key.grow || 1 }"
      >
        <span v-if="key.alt" class="alt">{{ key.alt }}</span>
        <span class="label">{{ key.label }}</span>
      </div>
    </div>
  </div>
</template>
