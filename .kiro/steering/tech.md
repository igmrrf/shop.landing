# Technology Stack

## Framework & Runtime
- **Next.js 15.5.4** with App Router
- **React 19.1.0** with React DOM
- **TypeScript 5** for type safety
- **Node.js** runtime

## Styling & UI
- **Tailwind CSS 4** for styling
- **PostCSS** for CSS processing
- **clsx** and **tailwind-merge** for conditional classes
- Custom UI components in `src/components/ui/`

## Code Quality & Tooling
- **Biome** for linting and formatting (replaces ESLint/Prettier)
- **TypeScript** strict mode enabled
- Path aliases configured (`@/*` → `./src/*`)

## Performance Optimizations
- **Turbopack** for faster builds and development
- **Next.js Image Optimization** with WebP/AVIF formats
- **SWC** for minification
- **Static optimization** enabled

## Common Commands

```bash
# Development
npm run dev          # Start dev server with Turbopack

# Build & Deploy
npm run build        # Production build with Turbopack
npm start           # Start production server

# Code Quality
npm run lint        # Run Biome linter
npm run format      # Format code with Biome
```

## Development Notes
- Uses **client-side rendering** patterns (`'use client'`)
- **Suspense** boundaries for loading states
- **Error boundaries** for error handling
- Custom hooks for state management
- **URL state synchronization** for filters