<script setup>
defineProps({ theorem: String, attribution: String })
</script>

<template>
  <MathFrame kind="theorem" :class="{ 'numbered-theorem': theorem }">
    <slot />
    <section v-if="theorem" class="theorem-block">
      <header class="theorem-heading">
        <h2>Theorem {{ theorem }} <span v-if="attribution">(<em>{{ attribution }}</em>)</span></h2>
      </header>
      <div class="theorem-statement">
        <slot name="statement" />
        <div v-if="$slots.focus" class="primary-eq"><slot name="focus" /></div>
      </div>
    </section>
    <div v-else-if="$slots.focus" class="primary-eq"><slot name="focus" /></div>
    <div v-if="$slots.after" class="theorem-after"><slot name="after" /></div>
    <div v-if="$slots.note" class="takeaway"><slot name="note" /></div>
  </MathFrame>
</template>

<style>
.numbered-theorem .folio { position:absolute; top:52px; right:66px; }
.numbered-theorem h1 { margin:0 82px 23px 0; }
.theorem-block {
  border-top:3px solid var(--blue);
  border-bottom:1px solid #a4bccd;
  background:#edf4f8;
  margin-bottom:22px;
}
.theorem-block .theorem-heading h2 {
  width:fit-content; margin:0; padding:7px 24px 10px;
  background:var(--blue); color:white;
  font:600 33px/1.1 var(--book); text-transform:none; letter-spacing:0;
}
.theorem-heading span { font:400 26px/1.2 var(--book); }
.theorem-statement { padding:18px 24px 32px; font-size:27px; line-height:1.32; text-wrap:pretty; }
.numbered-theorem .theorem-block .primary-eq { font-size:38px; }
.numbered-theorem.wide-equation .theorem-block .primary-eq { font-size:32px; }
.numbered-theorem .theorem-block .primary-eq .katex-display { margin:24px 0 0; }
.numbered-theorem .takeaway { margin-top:21px; }
.bulk-height .theorem-block { margin-bottom:32px; }
.bulk-height .theorem-after { display:grid; min-height:102px; align-content:center; }
.bulk-height .second-order .katex-display { margin:0; font-size:29px; }
.bulk-height .log-star + .second-order { margin-top:12px; }
.bulk-height:has(.log-star + .second-order) .theorem-block { margin-bottom:12px; }
</style>
