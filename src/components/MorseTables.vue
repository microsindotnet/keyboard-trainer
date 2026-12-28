<script setup>
import { morseTableGroups } from '../morseChants.js'

function formatCode(code) {
  return code.replace(/\./g, '·').replace(/-/g, '−')
}
</script>

<template>
  <section class="tables-screen">
    <div class="tables-header">
      <h1>Символы и напевы кода Морзе</h1>
      <a class="link-button" href="#">← Назад к тренажёру</a>
    </div>

    <div
      v-for="group in morseTableGroups"
      :key="group.title"
      class="tables-group"
    >
      <h2>{{ group.title }}</h2>
      <table>
        <thead>
          <tr>
            <th>Символ</th>
            <th>Код</th>
            <th>Напев</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(entry, symbol) in group.entries" :key="symbol">
            <td class="sym">{{ symbol }}</td>
            <td class="code">{{ formatCode(entry.code) }}</td>
            <td class="chant">{{ entry.chant || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
