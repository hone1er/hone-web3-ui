import { defineConfig } from 'tsup';

export default defineConfig({
  format: ['cjs', 'esm'],
  entry: ['./src/index.ts'],
  dts: true,
  clean: true,
  // Lets the component be imported from React Server Components (e.g. Next.js).
  banner: { js: '"use client";' },
});
