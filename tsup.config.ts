import { defineConfig } from 'tsup';

export default defineConfig({
  format: ['cjs', 'esm'],
  // `index.ts` starts with 'use client', which lets the components be imported
  // from React Server Components (e.g. Next.js). `server.ts` must not.
  entry: ['./src/index.ts', './src/server.ts'],
  dts: true,
  clean: true,
  // Only published as ESM, which `require` can't load everywhere.
  noExternal: [/^qr(\/|$)/],
});
