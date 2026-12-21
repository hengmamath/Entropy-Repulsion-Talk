<script setup>
defineProps({ playing:Boolean })
defineEmits(['toggle','replay'])
</script>

<template>
  <span class="cue-buttons" @pointerdown.stop @click.stop @touchstart.stop @touchend.stop @keydown.stop @keyup.stop @keydown.esc="$event.target.blur()">
    <button type="button" :aria-label="playing?'Pause animation':'Play animation'" :title="playing?'Pause (P)':'Play (P)'" @click="$emit('toggle')">
      <svg viewBox="0 0 20 20"><path fill="currentColor" :d="playing?'M4 3h4v14H4z M12 3h4v14h-4z':'M5 2L18 10 5 18z'"/></svg>
    </button>
    <button type="button" aria-label="Replay animation" title="Replay (R)" @click="$emit('replay')">
      <svg viewBox="0 0 20 20"><path d="M3 3v5h5M3.4 7.5A7 7 0 1 1 4 14" stroke="currentColor" fill="none" stroke-width="2"/></svg>
    </button>
  </span>
</template>

<style scoped>
.cue-buttons {display:inline-flex;gap:4px;align-items:center;}
.cue-buttons button {display:grid;place-items:center;width:28px;height:28px;}
.cue-buttons button svg {width:20px;height:20px;}
</style>
