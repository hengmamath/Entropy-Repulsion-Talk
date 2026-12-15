<script setup>
import katex from 'katex'
import { macros } from '../../lib/macros'
import { useId } from 'vue'
const id = 'mesh-' + useId()
const label = tex => katex.renderToString(tex, { macros: { ...macros } })
</script>

<template>
  <figure class="bulk-domain">
    <div class="domain">
      <svg viewBox="0 0 360 360" role="img" aria-label="The wall fills a disk in a square. The dashed circle is a distance delta inside its boundary.">
        <defs>
          <pattern :id="id" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.1" fill="#283650" opacity=".21"/>
          </pattern>
        </defs>
        <rect x="1" y="1" width="358" height="358" fill="#fffefa" stroke="#263854" stroke-width="1.8"/>
        <circle cx="180" cy="180" r="140" fill="#fae5d9" stroke="var(--rust)" stroke-width="2.5"/>
        <circle cx="180" cy="180" r="96" fill="#dce9f7" stroke="var(--blue)" stroke-width="2.3" stroke-dasharray="6 4"/>
        <rect width="360" height="360" :fill="'url(#'+id+')'"/>
        <path d="M276 180H320 M276 174v12 M320 174v12" stroke="var(--ink)" stroke-width="1.9"/>
        <circle cx="135" cy="205" r="5" fill="var(--ink)"/>
      </svg>
      <span style="left:91%;top:9%" v-html="label('\\sW')" />
      <span style="left:50%;top:17%;color:var(--rust)" v-html="label('\\sV')" />
      <span style="left:50%;top:44%;color:var(--blue)" v-html="label('\\sV^\\delta')" />
      <span style="left:82.8%;top:44%" v-html="label('\\delta')" />
      <span style="left:48%;top:61%" v-html="label('x/N')" />
    </div>
    <figcaption><slot /></figcaption>
  </figure>
</template>

<style scoped>
.bulk-domain { width: 346px; margin: 0 auto; }
.domain { position:relative; }
span { position: absolute; transform: translate(-50%,-50%); font-size: 23px; }
figcaption { margin-top: 13px; text-align:center; color:var(--muted); font-size:19px; line-height:1.3; }
</style>
