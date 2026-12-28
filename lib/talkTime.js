import { ref } from 'vue'

// Seconds since the talk started, or null. The talk starts with the first click on the opening
// animation, or else when the cover is left. The start is kept in the browser, so a reload or a
// speaker window opened late still shows the right time. A start over three hours old is ignored.
const key = 'talk-start'
// Set to 'here' by a start on the cover, and to 'left' once the cover is left. Both windows run
// these functions, so running one twice must change nothing.
const coverKey = 'talk-cover'
export const elapsed = ref(null)
export const fromCover = ref(false) // Whether the count includes the cover.
function tick() {
  let start = 0
  try {
    start = +localStorage.getItem(key)
    fromCover.value = localStorage.getItem(coverKey) !== null
  } catch { /* storage blocked: no timer */ }
  const seconds = Math.floor((Date.now() - start) / 1000)
  elapsed.value = seconds < 3 * 3600 ? seconds : null
}
// Tells whether the timer runs.
export function startTalk(onCover = false) {
  try {
    localStorage.setItem(key, Date.now())
    if (onCover) localStorage.setItem(coverKey, 'here')
    else localStorage.removeItem(coverKey)
  } catch { return false }
  tick()
  return true
}
// The cover waits for a new start, unless this is a reload or a second window after the start.
export function enterCover() {
  try {
    if (localStorage.getItem(coverKey) === 'here') return
    localStorage.removeItem(key)
    localStorage.removeItem(coverKey)
  } catch { return }
  tick()
}
export function leaveCover() {
  tick() // A window in the background ticks rarely.
  if (elapsed.value === null || !fromCover.value) startTalk()
  else localStorage.setItem(coverKey, 'left')
}
setInterval(tick, 250)
tick()
