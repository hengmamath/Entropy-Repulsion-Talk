<script setup>
defineProps({ section: { type: String, required: true }, plain: Boolean })
</script>

<template>
  <MathFrame kind="chapter" :folio="false">
    <div class="chapter-copy">
      <h2>Section {{ section }}</h2>
      <slot />
    </div>
    <ChapterDisk v-if="!plain && ['III', 'IV'].includes(section)" :section="section" />
  </MathFrame>
</template>

<style scoped>
.math-slide.is-chapter {
  display: grid;
  align-items: center;
}
.math-slide.is-chapter:has(.chapter-disk) {
  grid-template-columns: 574px 374px;
  column-gap: 40px;
}
.chapter-copy h2 {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 34px;
  font-size: 18px;
  letter-spacing: .13em;
}
.chapter-copy h2::before {
  content: '';
  width: 51px;
  height: 3px;
  background: var(--rust);
}
.chapter-copy :deep(h1) {
  font: 400 71px/1.03 var(--book);
  letter-spacing: -.034em;
  margin-bottom: 29px;
  text-wrap: initial;
}
.chapter-copy :deep(h1 em) { color: var(--blue); }
.chapter-copy :deep(p) {
  color: var(--rust);
  font: italic 31px/1.28 var(--book);
  letter-spacing: -.01em;
  text-wrap: balance;
}
</style>
