<script setup>
import { computed } from 'vue'
import { useSlideContext, useNav } from '@slidev/client'
defineProps({ kind: String, label: String, folio: { type: Boolean, default: true } })
const { $page, $slidev } = useSlideContext()
const { slides } = useNav()
// The 20-minute version leaves its section pages out of the page numbers. The addresses still count them.
const counted = computed(() => slides.value.filter(s => $slidev.configs.talk !== '20min' || s.meta.slide?.frontmatter.layout !== 'chapter'))
// Slidev suppresses navigation while a button has focus. A mouse click
// on a simulation should leave the arrow keys available to the speaker.
function onControlClick(event) {
  if (event.detail) event.target.closest?.('button')?.blur()
}
</script>

<template>
  <main class="math-slide" :class="'is-' + kind" @click.capture="onControlClick">
    <header v-if="label || folio" class="folio">
      <span class="kicker">{{ label }}</span>
      <span v-if="folio" class="page-no"><TalkTime />{{ counted.filter(s => s.no <= $page).length }} <i>/</i> {{ counted.length }}</span>
    </header>
    <slot />
  </main>
</template>
