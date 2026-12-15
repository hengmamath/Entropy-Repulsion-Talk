<template>
  <MathFrame kind="section" :folio="false">
    <div class="section-copy"><slot /></div>
    <div v-if="$slots.focus" class="section-focus"><slot name="focus" /></div>
  </MathFrame>
</template>
