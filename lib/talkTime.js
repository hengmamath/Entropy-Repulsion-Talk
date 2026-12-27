import { ref } from 'vue'

// Seconds since the cover was left, or null. The start is kept in the browser, so a reload or a
// speaker window opened late still shows the right time. A start over three hours old is ignored.
const key = 'talk-start'
export const elapsed = ref(null)
function tick() {
  let start = 0
  try { start = +localStorage.getItem(key) } catch { /* storage blocked: no timer */ }
  const seconds = Math.floor((Date.now() - start) / 1000)
  elapsed.value = seconds < 3 * 3600 ? seconds : null
}
export function startTalk() {
  try { localStorage.setItem(key, Date.now()) } catch { return }
  tick()
}
setInterval(tick, 250)
tick()
