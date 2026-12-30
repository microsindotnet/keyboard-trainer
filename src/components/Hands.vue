<script setup>
import { computed } from 'vue'

const props = defineProps({
  active: {
    type: Array,
    default: () => []
  }
})

const handBackground =
  'm 192.2,49.4 c -8.1,-1.6 -16,3.6 -17.7,11.7 l -7.1,35 c -0.3,1.3 -1.5,2.2 -2.9,2 -1.3,-0.2 -2.3,-1.4 -2.2,-2.7 l 5.4,-63.7 c 0.8,-9.1 -6,-17.1 -15,-17.8 -9.1,-0.8 -17.1,6 -17.8,15 l -4.6,54.2 c -0.1,1.4 -1.3,2.5 -2.8,2.4 -1.4,-0.1 -2.5,-1.2 -2.5,-2.7 V 16.5 c 0,-9.1 -7.4,-16.5 -16.5,-16.5 -9.1,0 -16.5,7.4 -16.5,16.5 v 65.3 c 0,1.2 -0.9,2.1 -2.1,2.2 -1.2,0.1 -2.2,-0.8 -2.3,-1.9 l -6.2,-53 c -1.1,-9 -9.3,-15.5 -18.3,-14.4 -9,1.1 -15.5,9.3 -14.4,18.3 l 12.9,109.2 c 0.2,1.4 -0.6,2.8 -1.9,3.4 -1.3,0.6 -2.8,0.3 -3.8,-0.7 l -27.6,-28.6 c -6.3,-6.6 -16.8,-6.8 -23.3,-0.4 -6.6,6.3 -6.8,16.8 -0.4,23.3 l 65.4,67.9 c 7.5,9.9 19.5,16.3 32.9,16.3 h 39.5 c 24.1,0 43.7,-19.6 43.7,-43.7 0,-16.6 1.7,-33 5,-49.3 l 12.9,-63.4 c 1.7,-8.1 -3.6,-16 -11.7,-17.7 z'

const fingerPaths = [
  'm 192.2,49.4 c -8.1,-1.6 -16,3.6 -17.7,11.7 l -7.1,35 c -0.3,1.3 -2.6,1.5 -3.4,3.5 8.4,6.3 27.8,14.4 26.5,33.3 l 13.4,-65.8 c 1.7,-8.1 -3.6,-16 -11.7,-17.7 z',
  'm 164,99.6 c 2,-0.8 -1.5,-2.9 -1.6,-4.3 l 5.4,-63.7 c 0.8,-9.1 -6,-17.1 -15,-17.8 -9.1,-0.8 -17.1,6 -17.8,15 l -4.6,54.2 c -0.2,1.4 -3.5,3.1 -2.8,4 15.8,2.5 25.5,8 36.5,12.5 z',
  'm 127.5,87 c 0.9,-0.9 -2.5,-2.8 -2.5,-4.2 V 16.5 C 125,7.4 117.6,0 108.5,0 99.4,0 92,7.4 92,16.5 v 65.3 c 0,1.1 -2.4,2.9 -1.6,3.7 C 103.5,83.2 115.8,83.9 127.4,87 Z',
  'm 90.5,85.5 c 0.4,-1.8 -2.7,-2.3 -2.9,-3.4 l -6.2,-53 c -1.1,-9 -9.3,-15.5 -18.3,-14.4 -9,1.1 -15.5,9.3 -14.4,18.3 l 10,85.2 c 8.3,-11.9 10.7,-26.4 31.8,-32.7 z',
  'm 61,138.1 c 0.2,1.4 -0.1,6.9 -1.4,7.5 -1.3,0.6 -2.8,0.3 -3.8,-0.7 l -27.6,-28.6 c -6.3,-6.6 -16.8,-6.8 -23.3,-0.4 -6.6,6.3 -6.8,16.8 -0.4,23.3 l 65.4,67.9 c -22.1,-23.3 1.3,-52.1 -8.9,-69 z'
]

const markerPositions = [
  [189.4, 64.2],
  [151.4, 29],
  [108.2, 15.5],
  [64.9, 30.3],
  [16.3, 127.9]
]

const fingerIndexByName = {
  '1': 4,
  '2': 3,
  '3': 2,
  '4': 1,
  '5': 0
}

const sides = ['left', 'right']

const activeBySide = computed(() => {
  const result = { left: [], right: [] }
  for (const id of props.active) {
    const side = id.startsWith('L') ? 'left' : 'right'
    result[side].push(fingerIndexByName[id[1]])
  }
  return result
})
</script>

<template>
  <div class="hands">
    <svg
      v-for="side in sides"
      :key="side"
      class="hand"
      :class="side === 'left' ? 'hand-left' : 'hand-right'"
      viewBox="-21 -21 247 266"
      role="img"
    >
      <path class="hand-background" :d="handBackground" />
      <path
        v-for="(d, i) in fingerPaths"
        :key="'f' + i"
        class="hand-finger"
        :class="'hand-finger-' + i"
        :d="d"
      />
      <path class="hand-foreground" :d="handBackground" />
      <circle
        v-for="(pos, i) in markerPositions"
        :key="'m' + i"
        v-show="activeBySide[side].includes(i)"
        class="hand-marker"
        :cx="pos[0]"
        :cy="pos[1]"
        r="7"
      />
    </svg>
  </div>
</template>
