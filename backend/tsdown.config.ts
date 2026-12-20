import { defineConfig } from 'tsdown';

// Bundles the server together with @gym-log/shared, which is published as TypeScript source.
// server.mjs runs as a plain Node.js server, vercel.mjs is the handler of the Vercel function.
export default defineConfig({
  entry: ['src/server.ts', 'src/vercel.ts'],
  format: 'esm',
  platform: 'node',
  dts: false,
});
