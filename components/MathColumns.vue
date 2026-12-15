<script setup>
defineProps({ kind: String })
</script>
<template>
  <MathFrame :kind="kind">
    <slot />
    <div class="math-columns" :class="{ solo: !$slots.figure }">
      <article><slot name="body" /></article>
      <aside v-if="$slots.figure"><slot name="figure" /></aside>
    </div>
  </MathFrame>
</template>
