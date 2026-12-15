import { watch, watchEffect } from 'vue'
import { useDrawings } from '@slidev/client'
import {
  shortcutsEnabled, shortcutsLocked, showGotoDialog, showInfoDialog,
  showOverview, showRecordingDialog,
} from '@slidev/client/state/storage.ts'

// CSS transitions have their own clock. Pause only the fades already running
// when playback stops, and release them on resume, replay or manual seeking.
export function useTransitionPause(figure, clock, isPaused) {
  watch(clock, (now, before, cleanup) => {
    if (before <= 0 || now > 0 || !figure.value || !isPaused()) return
    const fades = figure.value.getAnimations({ subtree: true })
      .filter(animation => animation.playState === 'running' && 'transitionProperty' in animation)
    for (const fade of fades) fade.pause()
    cleanup(() => {
      for (const fade of fades) if (fade.playState === 'paused') fade.play()
    })
  })
}

// Register on the live slide only. Capture also works when an animation's
// slider or playback buttons stop keyboard events from reaching Slidev.
export function useAnimationKeys(live, toggle, replay) {
  const { drawingEnabled } = useDrawings()
  function onKey(event) {
    if (event.defaultPrevented || event.repeat || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target
    if (target?.isContentEditable ||
        target?.closest?.('textarea, select, input:not([type="range"]), [role="textbox"]')) return
    const key = event.key.toLowerCase()
    if (key !== 'p' && key !== 'r') return
    event.preventDefault()
    if (key === 'p') toggle()
    else replay()
  }
  watchEffect(cleanup => {
    if (!live.value || !shortcutsEnabled.value || shortcutsLocked.value ||
        drawingEnabled.value || showOverview.value || showGotoDialog.value ||
        showInfoDialog.value || showRecordingDialog.value) return
    window.addEventListener('keydown', onKey, true)
    cleanup(() => window.removeEventListener('keydown', onKey, true))
  })
}
