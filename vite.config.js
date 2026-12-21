export default {
  base: './', // works on GitHub Pages sub-paths
  server: { host: true }, // expose on LAN for phone testing
  build: { chunkSizeWarningLimit: 1600 }
};
