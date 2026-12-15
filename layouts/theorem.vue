<template>
  <MathFrame kind="theorem">
    <slot />
    <div v-if="$slots.focus" class="primary-eq"><slot name="focus" /></div>
    <div v-if="$slots.after" class="theorem-after"><slot name="after" /></div>
    <div v-if="$slots.note" class="takeaway"><slot name="note" /></div>
  </MathFrame>
</template>
