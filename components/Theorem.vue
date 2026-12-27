<script setup>
// The frame for our own results: an underlined heading, a line hanging from it, and a short foot.
// The note slot replaces the authors when the page header already names them.
defineProps({ name: String })
</script>

<template>
  <section class="theorem">
    <header>{{ name }} <em>(<slot name="note">Fels, Louidor and M. ’26+</slot>)</em></header>
    <div class="statement"><slot /></div>
  </section>
</template>

<style scoped>
header {width:max-content;padding:0 6px 4px 0;border-bottom:2px solid var(--blue);font:600 27px/1.25 var(--book);color:var(--blue)}
em {font-weight:500}
header :slotted(p) {display:inline;margin:0}
.statement {position:relative;margin-left:20px;padding:9px 0 7px 14px;border-left:2px solid var(--blue)}
.statement::after {content:'';position:absolute;left:0;bottom:0;width:46px;border-bottom:2px solid var(--blue)}
.statement :slotted(.equation) {margin-bottom:0}
</style>
