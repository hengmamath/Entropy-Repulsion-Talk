<script setup>
// The frame for our own results: an underlined heading, a line hanging from it, and a short foot.
defineProps({ name: String })
</script>

<template>
  <section class="theorem">
    <header>{{ name }} <span class="credit">Fels, Louidor and M., 2026+</span></header>
    <div class="statement"><slot /></div>
  </section>
</template>

<style scoped>
header {width:max-content;padding:0 6px 4px 0;border-bottom:2px solid var(--blue);font:600 27px/1.25 var(--book);color:var(--blue)}
/* Inter looks larger than the serif: 23px matches the 27px of the heading. */
header .credit {margin-left:8px;font-size:23px}
.statement {position:relative;margin-left:20px;padding:9px 0 7px 14px;border-left:2px solid var(--blue)}
.statement::after {content:'';position:absolute;left:0;bottom:0;width:46px;border-bottom:2px solid var(--blue)}
.statement :slotted(.equation) {margin-bottom:0}
</style>
