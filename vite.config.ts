// The portable build goes through the same router and slide components as the live talk.
export default process.env.MATH_TALK_OFFLINE ? {
  plugins: [{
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
} : {}
