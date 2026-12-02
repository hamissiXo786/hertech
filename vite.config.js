import { defineConfig } from 'vite';
import { assemble } from './build/assemble.js';

export default defineConfig({
  plugins: [assemble()],
});
