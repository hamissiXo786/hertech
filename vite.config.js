import { defineConfig } from 'vite';
import { assemble } from './build/assemble.js';

export default defineConfig({
  // '/' locally; the GitHub Pages workflow sets BASE_PATH=/hertech/
  base: process.env.BASE_PATH || '/',
  plugins: [assemble()],
});
