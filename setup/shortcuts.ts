import { useDrawings, useNav } from '@slidev/client'
import { cursorStyle, showPresenterCursor } from '@slidev/client/state/storage.ts'
import { defineShortcutsSetup } from '@slidev/types'

export default defineShortcutsSetup((nav, defaults) => {
  const { isPlaying, isPresenterAvailable, router, currentSlideNo, prevRoute, clicks, clicksStart } = useNav()
  const { drawingEnabled } = useDrawings()
  function previousStep() {
    // Slidev normally enters the last reveal when stepping back across pages.
    if (clicks.value === clicksStart.value && prevRoute.value.meta.slide.frontmatter.restartFocusOnReturn)
      return nav.prevSlide()
    return nav.prev()
  }
  return [
    ...defaults.filter(key => key.name !== 'toggle_dark').map(key =>
      key.name === 'prev_left' ? { ...key, fn: previousStep } : key),
    { key: 'd', name: 'simulation_contrast', fn: () => window.dispatchEvent(new Event('math:contrast')) },
    {
      key: 'l', name: 'laser_pointer',
      fn() {
        if (drawingEnabled.value) return // While drawing, L selects the line tool.
        cursorStyle.value = cursorStyle.value === 'laser' ? 'cursor' : 'laser'
        showPresenterCursor.value = true
      },
    },
    { key: 'home', name: 'first_page', fn: nav.goFirst },
    { key: 'end', name: 'final_page', fn: nav.goLast },
    {
      key: 's', name: 'speaker_window',
      fn() {
        if (!isPlaying.value || !isPresenterAvailable.value || !router.hasRoute('presenter')) return
        const { href } = router.resolve({
          name: 'presenter',
          params: { no: currentSlideNo.value },
          query: router.currentRoute.value.query,
        })
        const popup = window.open(href, 'math-talk-presenter', 'popup,width=1360,height=820')
        if (popup) popup.focus()
      },
    },
  ]
})
