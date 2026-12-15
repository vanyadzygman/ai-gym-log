import { defineConfig } from 'tsdown';

// Bundles the server together with @gym-log/shared, which is published as TypeScript source.
export default defineConfig({
  entry: 'src/server.ts',
  format: 'esm',
  platform: 'node',
  dts: false,
});
