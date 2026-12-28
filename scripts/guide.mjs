// Generate a portable, printable guide without changing any slide or note.
// slides-20min.md goes with timing-20min.mjs and cues-20min.mjs.
import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {minute,schedule} from './timing.mjs'
import {macros} from '../lib/macros.js'
import assert from 'node:assert/strict'
import katex from 'katex'

const read=path=>readFileSync(path,'utf8')
const entry=process.argv[2]||'slides.md'
const version=entry.slice('slides'.length,-'.md'.length)
const {timings,openingCues,slot}=await import('./timing'+version+'.mjs')
const {cues,headlines,ownHeadings,closing}=await import('./cues'+version+'.mjs')
const {runningOrder,duration}=schedule(timings)
const font=path=>'url(data:font/woff2;base64,'+readFileSync(path).toString('base64')+') format("woff2")'
const kCss=read('node_modules/katex/dist/katex.css')
  .replace(/src: url\(([^)]*\.woff2)\)[^;]+;/g,(_,p)=>'src: '+font('node_modules/katex/dist/'+p)+';')
const projectFonts=read('styles/index.css').split(':root')[0]
  .replace(/url\("\.\.\/(assets\/fonts\/[^"]+)"\) format\("woff2"\)/g,(_,p)=>font(p))
const credits=['assets/fonts/Inter-OFL.txt','assets/fonts/STIX-OFL.txt','node_modules/katex/LICENSE'].map(read).join('\n')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const prose=s=>s.trim().split(/\n\n+/).map(p=>'<p>'+esc(p)
  .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
  .replace(/\$([^$]+)\$/g,(_,v)=>katex.renderToString(v,{macros:{...macros}}))+'</p>').join('')
const pages=read(entry).split(/\n---\nlayout: /)
const parts=pages.map(s=>s.split('<!--').pop().split('-->')[0].trim().replace(/^\*\*[^*]*\*\*\s*/,'').split('**Optional discussion, after the talk.**'))
const notes=parts.map(([s])=>s.trim().split('[click]'))
assert.deepEqual(cues.map(a=>a.length),timings.map(a=>a.length))
assert.deepEqual(notes.map(a=>a.length),timings.map(a=>a.length))
assert.equal(timings.length,pages.length)
assert.equal(headlines.length,pages.length)
const chapter=pages.map(s=>s.startsWith('chapter\n'))
for (const [i,s] of pages.entries()) {
 const stamp=s.match(/· (?:reach|finish at) (\d\d:\d\d)\*\*/)?.[1]
 if (stamp) assert.equal(stamp,minute(runningOrder.findLast(o=>o.slide===i+1).end),'Speaker time on slide '+(i+1))
 if (i<ownHeadings && !chapter[i]) continue
 const title=chapter[i]?s.match(/^title: (.+)$/m)?.[1]:s.match(/^# (.+)$/m)?.[1]
 assert.equal(headlines[i],title,'Rehearsal heading on slide '+(i+1))
}
// As at the top right of the slides (MathFrame.vue), the 20-minute version does not count section pages.
const number=i=>version!=='-20min'?i+1:chapter[i]?'Section':chapter.slice(0,i+1).filter(c=>!c).length
const marker=i=>chapter[i]?' class="chapter"':''
const toc=timings.map((_,i)=>{
 const {start}=runningOrder.find(o=>o.slide===i+1)
 return '<li'+marker(i)+'><a href="#page-'+(i+1)+'"><time>'+minute(start)+'</time><span>'+esc(headlines[i])+'</span></a></li>'
}).join('')
const sections=timings.map((_,i)=>{
 const list=runningOrder.filter(o=>o.slide===i+1)
 const frames=list.map(({click,start,seconds})=>{
  const detail=notes[i][click].trim()
  const cue=esc(cues[i][click])
  const tag=click?'→ '+click:'Start'
  const prompt='<summary><time>'+minute(start)+'</time><span class="key">'+tag+'</span><span>'+cue+'</span><span class="length">'+seconds+' s</span></summary>'
  assert.ok(detail.length>0)
  return '<details>'+prompt+'<div class="script">'+prose(detail)+'</div></details>'
 }).join('')
 const old=openingCues[i]?'<p class="old"><em>On stage</em> '+esc(openingCues[i])+'</p>':''
 const optional=parts[i][1]?'<details class="extra"><summary><time>U</time><span></span><span>Optional discussion of the upper bound</span></summary><div class="script">'+prose(parts[i][1])+'</div></details>':''
 return '<section id="page-'+(i+1)+'"'+marker(i)+'><h2><span>'+number(i)+'</span>'+esc(headlines[i])+'<small>'+minute(list[0].start)+' - '+minute(list.at(-1).end)+'</small></h2>'+old+frames+optional+'</section>'
}).join('')
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Entropic repulsion · Rehearsal notes</title><style>'+kCss+projectFonts+read('scripts/guide.css')+'</style><script type="text/plain" id="credits">'+credits+'</script></head><body id="top">'+
'<div class="tools"><a href="#top">Entropic repulsion</a><div><button id="toggle" type="button">Show full notes</button><button id="print" type="button">Print cues</button></div></div>'+
'<div class="shell"><aside><nav aria-label="Running order"><ol>'+toc+'</ol></nav></aside><main><header><p class="over">Heng Ma &nbsp; · &nbsp; Speaker’s copy</p><h1>Entropic repulsion</h1>'+
'<p class="line">The bulk and the boundary give different answers to the same question.</p>'+
'<p class="hint">Each arrow marks a reveal on the current slide. Select a cue to read the notes, or print the running order for the lectern.</p>'+
'<p class="keys"><b>S</b> Presenter &emsp; <b>P</b> Pause or play &emsp; <b>R</b> Replay'+(parts.some(p=>p[1])?' &emsp; <b>U</b> Upper bound on the final slide':'')+'</p>'+
'<p class="timing">Finish at '+minute(duration)+'. '+(duration>slot?'That is '+minute(duration-slot)+' too long':'Keep '+minute(slot-duration)+' in reserve')+'.</p></header>'+sections+
'<footer>'+closing+'</footer></main></div>'+
'<script>const toggle=document.getElementById("toggle");toggle.onclick=()=>{const all=[...document.querySelectorAll("details")];const next=all.some(el=>!el.open);all.forEach(el=>el.open=next);toggle.textContent=next?"Hide full notes":"Show full notes"};document.getElementById("print").onclick=()=>window.print()</script></body></html>'
const folder=resolve(process.env.MATH_TALK_OUTPUT||'output')
mkdirSync(folder,{recursive:true})
const target=join(folder,'rehearsal'+version+'-'+Date.now()+'.html')
writeFileSync(target,html,{flag:'wx'})
console.log(target)
