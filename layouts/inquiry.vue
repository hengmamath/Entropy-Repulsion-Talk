<script setup>
import '../lib/inquiry.css'
defineProps({ section: String, label: String })
</script>

<template>
  <MathFrame kind="inquiry" :label="section ? section + ' / ' + label : label">
    <slot />
  </MathFrame>
</template>
