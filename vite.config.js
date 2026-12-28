import { defineConfig } from 'vite';
import { createVeylMiddleware } from './server/veyl-runner.js';

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'veyll-local-runner',
      configureServer(server) {
        server.middlewares.use(createVeylMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(createVeylMiddleware());
      },
    },
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
  },
});
