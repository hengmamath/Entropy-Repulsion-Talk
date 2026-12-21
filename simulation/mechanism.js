import demo from './demo.html?raw'
import styles from './mechanism.css?raw'

// Keep the full five-scene page intact, including its original controls.
export const offlineLab = demo.replace(/<link [^>]*href="https:\/\/fonts\.g(?:oogleapis|static)\.com[^>]*>/gi,'')

// The bundled app is a single closure. Expose scene 3 to Slidev in place of
// the standalone boot loop. Only the slide stops at the first admissible lift.
const boot = "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();"
if (!offlineLab.includes(boot)) throw new Error('Could not locate the Full simulation startup code')
// Use the exact sample depth instead of converting through a log N and back.
// Keep the original field, capacity, displacement and rendering code. Skip
// the two statistical plots and the asymptotic reference planes on this slide.
const sweep = 'const a = this.aRaw(), h = a * L, f = this.cap.f;'
const stats = offlineLab.indexOf('    setLegend(',offlineLab.indexOf(sweep))
const end = offlineLab.indexOf('    this.syncButtons();',stats)
if (!offlineLab.includes(sweep) || stats < 0 || end < 0)
  throw new Error('Could not locate the mechanism display in Full simulation')
const scene = offlineLab.slice(0,stats) + `
    setLegend('<span class="below-key"><span class="sw"></span>Below the wall</span>')
    setHUD([{ v: marks.length.toLocaleString('en-US'), k: 'Sites below the wall', cls: 'wall big' }])
` + offlineLab.slice(end)

// The fourth root keeps sparse sites visible while the sum of their marker
// areas decreases as sites clear the wall. Both views use the same diameter.
const markerSize = 'function markerDiameter(count) { return 9 / Math.pow(1 + count / 18, 0.25) }'
export const mechanismPage = scene
  .replace(boot, 'window.mechanism = { S, Mech, Stage, readColors, themeTo3D, go, setView, rerenderAll, orbit };')
  .replace(sweep,'const h = Math.max(0, this.depth[0]) * (this.s / 1000), f = this.cap.f;')
  .replace('refs: [H], refsM: [M], marks, below: true','marks, below: true')
  .replace('lang="zh-CN"', 'lang="en" data-theme="light"')
  .replace('</head>', '<style>' + styles + '</style></head>')
  .replace('aria-label="模拟画面"', 'aria-label="Sample lifted above a disk"')
  .replace("const crossing = '#0d46a8'", "const crossing = getComputedStyle(document.documentElement).getPropertyValue('--below').trim()")
  .replace(/const MAXMARK = 6000;[^\n]*/, markerSize)
  .replace('new Float32Array(MAXMARK * 3)', 'new Float32Array(S.N * S.N * 3)')
  .replace('cnt > MAXMARK ? 1.5 : spec.N >= 128 ? 4 : 6', 'markerDiameter(cnt)')
  .replace(' && spec.marks.length <= MAXMARK', '')
  .replace('Math.max(1.6 * dpr, c * 0.42)', 'markerDiameter(spec.marks.length) * dpr / 2')
  .replace('if (rr > 2.5 * dpr) ctx.stroke();', 'ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, rr/dpr - 2)); ctx.stroke(); ctx.restore();')
  .replace('<i class="m">φ</i> = ', 'Height ')
