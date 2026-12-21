// Each build gets a new directory. Do not clear an existing dist/ or overwrite a previous export.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join, basename } from 'node:path'
import { tmpdir } from 'node:os'

const args = process.argv.slice(2)
const offline = args.includes('--offline')
const entry = args.find(a => a.endsWith('.md')) || 'slides.md'
const folder = resolve(process.env.MATH_TALK_OUTPUT || 'output')
mkdirSync(folder, { recursive: true })
const dest = mkdtempSync(join(offline ? tmpdir() : folder, 'site-'))
const build = spawnSync(process.execPath, [
  'node_modules/@slidev/cli/bin/slidev.mjs', 'build', entry,
  '--out', dest, '--base', './', '--router-mode', 'hash',
], { stdio: 'inherit', env: { ...process.env, MATH_TALK_OFFLINE: offline ? '1' : '' } })
if (build.status !== 0) process.exit(build.status ?? 1)
if (!offline) {
  console.log('Web project:', dest)
  process.exit(0)
}
const asset = name => readFileSync(join(dest, name), 'utf8')
const source = asset('index.html')
const html = source
  .replace(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/g,
    (_, file) => '<style>' + asset(file) + '</style>')
  .replace(/<script type="module" [^>]*src="([^"]+)"><\/script>/g,
    (_, file) => '<script type="module">' + asset(file).replace(/<\/script/gi, '<\\/script') + '</script>')
if (!html.includes('<script type="module">') || /(?:href|src)="\.\/assets\//.test(html))
  throw new Error('Unexpected HTML structure. Check the Vite build before sharing.')
if (!html.includes('gff-talk-file:'))
  throw new Error('File-specific navigation channels were not added to this export.')
const file = join(folder, basename(entry, '.md') + '-' + Date.now() + '.html')
// Keep font licences alongside the font data in the distributable file.
const credits = ['Inter-OFL.txt','STIX-OFL.txt'].map(name => readFileSync(join('assets/fonts',name),'utf8')).join('\n')
// The bundle also contains the complete HTML of the simulation, including
// its own closing head tag. Insert the licences at the outer opening tag.
const licensed = html.replace('<head>',()=>'<head><script type="text/plain" id="font-licences">'+credits+'</script>')
const result = args.includes('--template') ? await (await import('./template.mjs')).withTemplate(licensed) : licensed
writeFileSync(file, result, { flag: 'wx' })
console.log('Offline file:', file)
