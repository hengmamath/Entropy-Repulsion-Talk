<template>
  <MathFrame kind="cover" :folio="false">
    <div class="cover-copy" :class="{ solo: !$slots.figure }">
      <slot />
      <div v-if="$slots.author" class="credits"><slot name="author" /></div>
    </div>
    <div v-if="$slots.figure" class="cover-figure"><slot name="figure" /></div>
  </MathFrame>
</template>
