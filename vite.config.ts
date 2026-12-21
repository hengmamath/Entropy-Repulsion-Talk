// Slidev 53 keys shared navigation by talk title. The original deck has
// exactly the same title, so static builds must also distinguish file paths.
// The projector and the presenter use the same pathname and different hashes.
// Scope only Slidev's own sync keys. No global browser API is replaced.
const fileSync = {
  name: 'math-talk-file-sync',
  enforce: 'pre',
  apply: 'build',
  transform(source: string, id: string) {
    if (!id.split('?')[0].endsWith('/@slidev/client/state/syncState.ts')) return
    const init = 'function init(channelKey: string) {'
    if (!source.includes(init)) this.error('Check the Slidev sync entry point after upgrading.')
    return {
      code: source.replace(init, init + "\n    channelKey = 'gff-talk-file:' + location.pathname + ':' + channelKey"),
      map: null,
    }
  },
}

// The portable build goes through the same router and slide components as the live talk.
export default process.env.MATH_TALK_OFFLINE ? {
  plugins: [fileSync, {
    name: 'math-talk-single-chunk',
    enforce: 'post',
    configResolved(config) {
      // Slidev normally splits Vue, icons and Shiki into external files.
      const out = config.build.rolldownOptions.output
      for (const item of [out].flat()) {
        delete item.manualChunks
        item.codeSplitting = false
      }
    },
  }],
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: 16 * 1024 * 1024,
  },
} : { plugins: [fileSync] }
