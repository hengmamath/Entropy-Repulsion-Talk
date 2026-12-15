<script setup>
defineProps({ num: [String, Number] })
</script>

<template>
  <div class="proof-step">
    <span class="ordinal">{{ num }}</span>
    <div><slot /></div>
  </div>
</template>
