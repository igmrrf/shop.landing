import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { defineConfig } from 'vite';
import tsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    tsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart({
      srcDirectory: './src',
      router: {
        routesDirectory: './src/routes',
        generatedRouteTree: './src/routeTree.gen.ts',
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@tanstack/react-table')) {
              return 'vendor-table';
            }
            if (id.includes('@tanstack/react-form')) {
              return 'vendor-form';
            }
            if (id.includes('uploadthing')) {
              return 'vendor-uploadthing';
            }
            if (id.includes('@tanstack/react-virtual')) {
              return 'vendor-virtual';
            }
          }
          return undefined;
        },
      },
    },
  },
});
