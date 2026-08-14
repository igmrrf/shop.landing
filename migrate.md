# Migration Plan: Replacing Next.js with TanStack Start

## 1. Executive Summary

This document provides the migration strategy and execution roadmap to transition the **Hikari** e-commerce platform from **Next.js 16 (App Router)** to **TanStack Start** (`@tanstack/start`).

By migrating to TanStack Start, the entire stack achieves 100% cohesion under the **TanStack Ecosystem** and **Drizzle ORM**, removing vendor lock-in, eliminating Next.js-specific compiler quirks, and providing end-to-end type-safe routing, server functions, data loading, and state management.

---

## 2. Architecture Comparison: Next.js vs. TanStack Start

```mermaid
graph TD
    subgraph NextJS ["Current Next.js Architecture"]
        N_Routing["App Router (src/app/**)"]
        N_ServerActions["Server Actions / Route Handlers (route.ts)"]
        N_SEO["generateMetadata / Head tags"]
        N_Bundler["Turbopack / Webpack"]
        N_Links["next/link & next/navigation"]
    end

    subgraph TanStackStart ["Target TanStack Start Architecture"]
        T_Routing["TanStack Router (src/routes/** - File Route Generation)"]
        T_ServerFunctions["TanStack Server Functions (createServerFn)"]
        T_SEO["Route head() method with full type-safe meta"]
        T_Bundler["Vite + Nitro Engine"]
        T_Links["@tanstack/react-router Link & useNavigate"]
    end

    subgraph UnifiedCore ["Unified Core Libraries (Preserved)"]
        Drizzle["Drizzle ORM (PostgreSQL / Neon)"]
        Query["TanStack Query (Caching & Hydration)"]
        Store["TanStack Store (Global State)"]
        Table["TanStack Table (Admin Data Grids)"]
        Form["TanStack Form (Product & Address Forms)"]
        Virtual["TanStack Virtual (Product Showcase)"]
    end

    NextJS -.->|Migrate to| TanStackStart
    TanStackStart --> UnifiedCore
```

### Feature-by-Feature Mapping

| Feature Area | Current (Next.js 16 App Router) | Target (TanStack Start) |
| :--- | :--- | :--- |
| **Bundler & Dev Server** | Turbopack / Next.js Server | **Vite + Nitro (Vinxi)** |
| **Routing System** | File-system (`src/app/**/page.tsx`) | **TanStack Router (`src/routes/**.tsx`)** with strict route trees |
| **Root Shell** | `src/app/layout.tsx` | **`src/routes/__root.tsx`** with `HeadContent` and `Scripts` |
| **Data Fetching & Preloading**| Server Components / Client `useQuery` | **Route `loader` functions** integrated with `QueryClient` prefetching |
| **Server Operations / RPC** | API Route Handlers (`route.ts`) | **`createServerFn`** (type-safe RPC) + Nitro route handlers |
| **Metadata & SEO** | `export const metadata` / `generateMetadata` | **`head: () => ({ meta, links, scripts })`** in route definitions |
| **Navigation & Links** | `next/link`, `useRouter()`, `useSearchParams()`| **`Link`**, **`useNavigate()`**, **`useSearch()`** from `@tanstack/react-router` |
| **Error Handling** | `error.tsx` & `not-found.tsx` | Route-level `errorComponent` & `notFoundComponent` |
| **Image Handling** | `next/image` | Standard responsive `<img>` or `@unpic/react` |

---

## 3. Detailed Route & Component Mapping

### Route Structure Migration

```
Next.js Path                          -> TanStack Start Route
-----------------------------------------------------------------------------------------
src/app/layout.tsx                    -> src/routes/__root.tsx
src/app/page.tsx                      -> src/routes/index.tsx
src/app/product/[id]/page.tsx         -> src/routes/product.$id.tsx
src/app/checkout/page.tsx             -> src/routes/checkout.index.tsx
src/app/checkout/success/page.tsx     -> src/routes/checkout.success.tsx
src/app/admin/layout.tsx              -> src/routes/admin.tsx (nested layout)
src/app/admin/page.tsx                -> src/routes/admin/index.tsx
src/app/admin/orders/page.tsx         -> src/routes/admin/orders.index.tsx
src/app/admin/orders/[id]/page.tsx    -> src/routes/admin/orders.$id.tsx
src/app/admin/products/[id]/edit/page -> src/routes/admin/products.$id.edit.tsx
src/app/admin/stats/page.tsx          -> src/routes/admin/stats.tsx
src/app/not-found.tsx                 -> src/routes/__root.tsx (notFoundComponent)
src/app/error.tsx                     -> src/routes/__root.tsx (errorComponent)
```

### API & Server Function Migration

Next.js API route handlers convert directly into TanStack Start Server Functions (`createServerFn`), giving direct end-to-end type safety from server queries down to frontend components without manual fetch URL plumbing:

```typescript
// Example: src/server/products.ts
import { createServerFn } from '@tanstack/start';
import { getAllProducts, getProductById } from '@/lib/data';

export const fetchProductsServer = createServerFn({ method: 'GET' })
  .validator((input: { category?: string; brand?: string } | undefined) => input)
  .handler(async ({ data }) => {
    return await getAllProducts();
  });

export const fetchProductByIdServer = createServerFn({ method: 'GET' })
  .validator((productId: string) => productId)
  .handler(async ({ data: productId }) => {
    const product = await getProductById(productId);
    if (!product) throw new Error('Product not found');
    return product;
  });
```

---

## 4. Step-by-Step Implementation Roadmap

### Phase 1: Dependencies & Configuration Setup

1. **Remove Next.js Dependencies**:
   ```bash
   npm uninstall next eslint-config-next
   ```
2. **Install TanStack Start & Build Tooling**:
   ```bash
   npm install @tanstack/start @tanstack/react-router @tanstack/react-router-with-query vinxi vite vite-tsconfig-paths
   npm install -D @tanstack/router-devtools @tanstack/router-plugin
   ```
3. **Configure `app.config.ts`**:
   ```typescript
   // app.config.ts
   import { defineConfig } from '@tanstack/start/config';
   import tsConfigPaths from 'vite-tsconfig-paths';

   export default defineConfig({
     vite: {
       plugins: [
         tsConfigPaths({
           projects: ['./tsconfig.json'],
         }),
       ],
     },
   });
   ```
4. **Update `package.json` scripts**:
   ```json
   {
     "scripts": {
       "dev": "vinxi dev",
       "build": "vinxi build",
       "start": "vinxi start",
       "check": "tsc --noEmit && biome check ."
     }
   }
   ```

---

### Phase 2: Root Shell & Context Providers

Create `src/routes/__root.tsx` serving as the single entry layout:

```tsx
// src/routes/__root.tsx
import {
  Outlet,
  ScrollRestoration,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { QueryProvider } from '@/providers/QueryProvider';
import { GlobalStateProvider } from '@/lib/store';
import GlobalCartSidebar from '@/components/GlobalCartSidebar';
import NotificationSystem from '@/components/ui/NotificationSystem';
import StateErrorBoundary from '@/components/ui/StateErrorBoundary';
import '@/app/globals.css';

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Hikari - Premium Tech Reimagined' },
      { name: 'description', content: 'Curated premium smartphones, laptops, and displays.' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&display=swap' },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryProvider>
          <StateErrorBoundary>
            <GlobalStateProvider>
              <Outlet />
              <GlobalCartSidebar />
              <NotificationSystem />
            </GlobalStateProvider>
          </StateErrorBoundary>
        </QueryProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

---

### Phase 3: Route Migration with Query Loaders

#### 1. Home Page (`src/routes/index.tsx`)
```tsx
// src/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router';
import { fetchProductsServer } from '@/server/products';
import ProductShowcase from '@/components/ProductShowcase';

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    return context.queryClient.ensureQueryData({
      queryKey: ['products'],
      queryFn: () => fetchProductsServer(),
    });
  },
  component: HomePage,
});

function HomePage() {
  return <ProductShowcase />;
}
```

#### 2. Product Detail Route (`src/routes/product.$id.tsx`)
```tsx
// src/routes/product.$id.tsx
import { createFileRoute, notFound } from '@tanstack/react-router';
import { fetchProductByIdServer } from '@/server/products';
import ProductDetail from '@/components/ProductDetail';

export const Route = createFileRoute('/product/$id')({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.ensureQueryData({
      queryKey: ['product', params.id],
      queryFn: () => fetchProductByIdServer({ data: params.id }),
    });

    if (!product) {
      throw notFound();
    }

    return { product };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name} | Hikari` },
      { name: 'description', content: loaderData?.product.description },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  return <ProductDetail product={product} />;
}
```

---

### Phase 4: Webhooks, Raw Body & Nitro Handlers

For Paystack webhook verification (`src/app/api/webhooks/paystack/route.ts`):
- Nitro provides event handlers with raw body stream access via `readRawBody(event)`.
- Create `src/server/routes/api/webhooks/paystack.post.ts` to verify HMAC SHA-512 signatures without middleware interference.

---

### Phase 5: Navigation & Asset Refactoring

1. **Replace `next/navigation`**:
   - `useRouter()` -> `useNavigate()` from `@tanstack/react-router`
   - `useSearchParams()` -> `useSearch()` from `@tanstack/react-router` (fully schema-validated with Zod).
   - `useParams()` -> `Route.useParams()`.
2. **Replace `next/link`**:
   - `<Link href="...">` -> `<Link to="...">` with autocomplete route paths.
3. **Replace `next/image`**:
   - Standard `<img>` with Tailwind styling or responsive modern picture tags with WebP/AVIF support.

---

## 5. Risk Assessment & Verification Matrix

| Area | Risk Level | Mitigation Strategy |
| :--- | :--- | :--- |
| **SEO & SSR** | Low | TanStack Start renders full SSR with `HeadContent` and automated meta tags. |
| **Paystack Webhook HMAC** | Medium | Use Nitro's `readRawBody()` for exact byte-level cryptographic signature checking. |
| **Client Storage Persistence** | Zero | TanStack Store is framework-agnostic and maintains local storage sync seamlessly. |
| **Database Performance** | Zero | Drizzle ORM runs identical queries via PostgreSQL pool. |

---

## 6. Verification Checklist

- [ ] Complete replacement of Next.js imports (`next/*`) across all components.
- [ ] Run `npx tsc --noEmit` to verify type generation for all TanStack file routes.
- [ ] Run `npx biome check .` to ensure 0 lint or formatting errors.
- [ ] Execute `vinxi build` to ensure production bundle compiles cleanly.
- [ ] Verify checkout, cart, search, and admin flows against live Neon PostgreSQL database.
