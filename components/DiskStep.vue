<script setup>
import katex from 'katex'
const tex = s => katex.renderToString(s)
</script>
<template>
  <figure>
    <div class="disks">
      <svg viewBox="0 0 395 317" role="img" aria-label="The wall disk has half the radius of the field domain. The next wall has half the radius of this wall.">
        <circle cx="161" cy="159" r="148" fill="#e9eff4" stroke="var(--ink)" stroke-width="2"/>
        <circle cx="161" cy="159" r="74" fill="#f7dfce" stroke="var(--rust)" stroke-width="2.5"/>
        <circle cx="161" cy="159" r="37" fill="#c6ddeb" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="5 3"/>
        <circle cx="161" cy="159" r="4" fill="var(--ink)"/>
        <path d="M249.8 40.6H316" stroke="var(--ink)" stroke-width="1.7"/>
        <path d="M235 159H316" stroke="var(--rust)" stroke-width="1.7"/>
        <path d="M183.2 188.6L252 261H316" stroke="var(--blue)" stroke-width="1.7" fill="none"/>
      </svg>
      <span style="top:13%" v-html="tex('D_{2^n}')" />
      <span style="top:50%;color:var(--rust)" v-html="tex('D_{2^{n-1}}')" />
      <span style="top:82%;color:var(--blue)" v-html="tex('D_{2^{n-2}}')" />
    </div>
    <figcaption>The <b>next wall</b> has half the radius of the <strong>current wall</strong>.</figcaption>
  </figure>
</template>
<style scoped>
figure{margin:0 auto;width:395px;font:21px/1.4 var(--text)}
.disks{position:relative}
span{position:absolute;left:82%;transform:translateY(-50%);font-size:25px}
figcaption{margin:19px 0 0;color:var(--muted);text-wrap:balance}
figure figcaption strong{color:var(--rust)}
</style>
