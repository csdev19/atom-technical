import { defineConfig } from 'tsdown';

export default defineConfig({
  // Entry points for each domain layer
  entry: {
    entities: 'src/entities/index.ts',
    'value-objects': 'src/value-objects/index.ts',
    types: 'src/types/index.ts',
    repositories: 'src/repositories/index.ts',
    auth: 'src/auth/index.ts',
  },

  // Output formats
  format: ['esm'],

  // Output settings
  outDir: 'dist',
  clean: true,
  sourcemap: true,

  // TypeScript settings
  dts: true, // Generate .d.ts files

  // External dependencies (don't bundle these)
  external: ['zod'],

  // Target environment
  target: 'es2022',

  // Bundle settings
  treeshake: true,
  minify: false, // Keep readable for library distribution
});

