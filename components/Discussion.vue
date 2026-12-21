<script setup>
import { watch,watchEffect } from 'vue'
import { useIsSlideActive,useSlideContext,useDrawings } from '@slidev/client'
import { shortcutsEnabled,shortcutsLocked,showOverview,showGotoDialog,showInfoDialog,showRecordingDialog } from '@slidev/client/state/storage.ts'
import { useSharedNumber } from '../lib/speaker.js'
const {$renderContext}=useSlideContext()
const {drawingEnabled}=useDrawings()
const active=useIsSlideActive()
const board=useSharedNumber('upper-bound',0,0,2)
const next=()=>{board.value=(board.value+1)%3}
function press(event){
  if(event.defaultPrevented||event.altKey||event.metaKey||event.ctrlKey||event.repeat||event.isComposing||event.key.toLowerCase()!=='u')return
  if(event.target?.isContentEditable||event.target?.closest?.('input,textarea,select,[role=textbox]'))return
  event.preventDefault()
  next()
}
watch(active,on=>{if(!on)board.value=0})
watchEffect(cleanup=>{
  if(!active.value||!['slide','presenter'].includes($renderContext.value)||!shortcutsEnabled.value||shortcutsLocked.value||
     drawingEnabled.value||showOverview.value||showGotoDialog.value||showInfoDialog.value||showRecordingDialog.value)return
  window.addEventListener('keydown',press,true)
  cleanup(()=>window.removeEventListener('keydown',press,true))
})
</script>
<template>
  <div class="discussion">
    <div v-if="active" class="discussion-controls" @pointerdown.stop @click.stop>
      <button v-if="board===1" @click="board=0">Conclusion</button>
      <button @click="next">{{['Upper bound','Estimate','Conclusion'][board]}} <kbd>U</kbd></button>
    </div>
    <slot v-if="board===0"/>
    <slot v-else-if="board===1" name="geometry"/>
    <slot v-else name="estimate"/>
  </div>
</template>
<style scoped>
.discussion-controls {position:absolute;top:40px;right:161px;display:flex;gap:16px;}
.discussion-controls button {font:500 16px/1.35 var(--text);color:var(--muted);}
.discussion-controls kbd {font:500 15px/1.4 var(--text);color:var(--blue);border-bottom:1px solid var(--hair);margin-left:5px;}
</style>
