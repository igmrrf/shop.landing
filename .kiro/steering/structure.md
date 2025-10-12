# Project Structure

## Root Level
- **Configuration files**: `next.config.ts`, `tsconfig.json`, `biome.json`, `postcss.config.mjs`
- **Package management**: `package.json`, `package-lock.json`
- **Documentation**: `README.md`, `docs/` folder

## Source Structure (`src/`)

### App Directory (`src/app/`)
Next.js App Router structure:
- `layout.tsx` - Root layout component
- `page.tsx` - Home page (main product showcase)
- `globals.css` - Global styles
- `error.tsx`, `loading.tsx` - Error and loading UI
- `product/[id]/` - Dynamic product detail pages

### Components (`src/components/`)
- **Main components**: `Header`, `ProductCard`, `ProductGrid`, `FilterBar`, `SearchBar`, `SortDropdown`
- **WhatsApp integration**: `WhatsAppCTA`
- **UI components** (`ui/`): `ErrorBoundary`, `OptimizedImage`, `Skeleton`

### Hooks (`src/hooks/`)
Custom React hooks:
- `useProductFilters` - Product filtering and search logic
- `useWhatsApp` - WhatsApp integration functionality
- `useDebounce` - Input debouncing
- `useLocalStorage` - Local storage management
- `index.ts` - Hook exports

### Library (`src/lib/`)
- **Types** (`types.ts`) - TypeScript interfaces and types
- **Constants** (`constants.ts`) - App-wide constants
- **Utils** (`utils.ts`) - Utility functions
- **Data** (`data/`) - Product data and mock data

## Naming Conventions
- **Components**: PascalCase (e.g., `ProductCard.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useProductFilters.ts`)
- **Types**: PascalCase interfaces (e.g., `Product`, `FilterOptions`)
- **Files**: kebab-case for non-components (e.g., `whatsapp-integration.md`)

## Import Patterns
- Use `@/` path alias for all internal imports
- Group imports: external libraries first, then internal modules
- Prefer named exports over default exports for utilities