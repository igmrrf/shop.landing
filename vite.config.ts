import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    tsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart({
      server: {
        preset: 'vercel',
      },
      srcDirectory: './src',
      router: {
        routesDirectory: './routes',
        generatedRouteTree: './routeTree.gen.ts',
      },
    }),
    viteReact(),
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      onwarn(warning, warn) {
        if (
          warning.code === 'MODULE_LEVEL_DIRECTIVE' ||
          warning.message?.includes('Module level directives cause errors when bundled') ||
          warning.code === 'UNUSED_EXTERNAL_IMPORT' ||
          warning.message?.includes('imported from external module')
        ) {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react/') || id.includes('react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('@tanstack/react-router') || id.includes('@tanstack/router-core')) {
              return 'vendor-router';
            }
            if (id.includes('@tanstack/react-query') || id.includes('@tanstack/query-core')) {
              return 'vendor-query';
            }
            if (id.includes('@tanstack/react-table') || id.includes('@tanstack/table-core')) {
              return 'vendor-table';
            }
            if (id.includes('@tanstack/react-form') || id.includes('@tanstack/form-core')) {
              return 'vendor-form';
            }
            if (id.includes('@tanstack/react-virtual') || id.includes('@tanstack/virtual-core')) {
              return 'vendor-virtual';
            }
            if (id.includes('uploadthing') || id.includes('@uploadthing/react')) {
              return 'vendor-uploadthing';
            }
            if (id.includes('@paystack/inline-js')) {
              return 'vendor-paystack';
            }
          }
          return undefined;
        },
      },
    },
  },
});
