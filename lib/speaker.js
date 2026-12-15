import { ref, watch } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'

// Only the two live views exchange parameters. Overview and next-slide previews
// are isolated, and no data leaves the browser.
export function useSharedNumber(name, initial, min = -Infinity, max = Infinity) {
  const value = ref(initial)
  const active = useIsSlideActive()
  const { $page, $renderContext } = useSlideContext()
  watch([active, $renderContext], ([on, context], _, cleanup) => {
    if (!on || !['slide','presenter'].includes(context) || typeof BroadcastChannel === 'undefined') return
    let channel
    try {
      channel = new BroadcastChannel(['math-talk', location.pathname, $page.value, name].join(':'))
    } catch {
      return
    }
    let receiving = false
    channel.onmessage = ({ data }) => {
      if (data === 'sync') channel.postMessage(value.value)
      if (!Number.isFinite(data) || data < min || data > max) return
      receiving = true
      value.value = data
      receiving = false
    }
    const stop = watch(value, v => {
      if (!receiving) channel.postMessage(v)
    }, { flush: 'sync' })
    if (context === 'presenter') channel.postMessage('sync')
    cleanup(() => { stop(); channel.close() })
  }, { immediate: true })
  return value
}
