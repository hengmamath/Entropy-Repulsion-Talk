<template>
  <MathFrame kind="proof">
    <slot />
    <div v-if="$slots.note" class="takeaway"><slot name="note" /></div>
  </MathFrame>
</template>
