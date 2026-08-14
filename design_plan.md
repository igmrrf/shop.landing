# Architecture & Migration Plan: Drizzle ORM & TanStack Suite Integration

## 1. Executive Summary

This document records the completed end-to-end migration of the **Hikari** e-commerce application from Prisma to **Drizzle ORM** (PostgreSQL/Neon) and from custom React state/fetch mechanisms to the modern **TanStack ecosystem** (TanStack Query, TanStack Table, TanStack Form, TanStack Store, and TanStack Virtual).

---

## 2. Target Architecture & Implementation

```mermaid
graph TD
    subgraph Frontend ["Frontend UI (Next.js 16 App Router)"]
        UI_Components["React Components & Pages"]
        TanStack_Query["TanStack Query (Data Fetching & Cache)"]
        TanStack_Store["TanStack Store (Reactive Global State: Cart, Checkout, UI)"]
        TanStack_Form["TanStack Form (Product Edit, Address, Checkout)"]
        TanStack_Table["TanStack Table (Admin Orders Grid)"]
        TanStack_Virtual["TanStack Virtual (Product Grid & Data Lists)"]
    end

    subgraph API ["Next.js API Layer"]
        API_Products["/api/products & /api/products/[id]"]
        API_Admin["/api/admin/orders & /api/admin/stats"]
        API_Checkout["/api/checkout/* & Paystack Webhooks"]
    end

    subgraph Database ["Data Access Layer"]
        Drizzle_ORM["Drizzle ORM (drizzle-orm/postgres-js)"]
        Drizzle_Schema["Drizzle Schema (src/lib/db/schema.ts)"]
        Neon_Postgres[("Neon PostgreSQL Database")]
    end

    UI_Components --> TanStack_Query
    UI_Components --> TanStack_Store
    UI_Components --> TanStack_Form
    UI_Components --> TanStack_Table
    UI_Components --> TanStack_Virtual

    TanStack_Query --> API
    API --> Drizzle_ORM
    Drizzle_ORM --> Drizzle_Schema
    Drizzle_ORM --> Neon_Postgres
```

---

## 3. Migration Outcomes & Verification

### Phase 1: Database Layer (Prisma -> Drizzle ORM) — [COMPLETED]
- [x] Created `src/lib/db/schema.ts` defining `products` table in Postgres with full type mapping (`ProductRecord`, `NewProductRecord`).
- [x] Created `src/lib/db/index.ts` with singleton `postgres` client and `drizzle` instance with connection pooling.
- [x] Created `drizzle.config.ts` for schema migrations (`drizzle-kit`).
- [x] Rewrote `src/lib/data/database.ts` using Drizzle query builders (`db.select()`, `db.insert()`, `db.update()`, `db.delete()`).
- [x] Rewrote API routes (`src/app/api/admin/stats/route.ts`, `src/app/api/migrate-demo-data/route.ts`).
- [x] Rewrote maintenance scripts (`scripts/setup-database.ts`, `scripts/migrate-demo-data.ts`, `scripts/check-migration.ts`, `scripts/reset-database.ts`).
- [x] Executed database validation: Verified 25 live products in Neon PostgreSQL with 100% data integrity.
- [x] Completely uninstalled Prisma (`@prisma/client`, `prisma`) and deleted `prisma/` folder.

---

### Phase 2: State & Data Fetching (TanStack Query & TanStack Store) — [COMPLETED]
- [x] Created `src/providers/QueryProvider.tsx` with QueryClientProvider (`staleTime`, `gcTime`, automatic retries).
- [x] Integrated `QueryProvider` into `src/app/layout.tsx`.
- [x] Refactored `src/hooks/useProducts.ts` with `useQuery` and `useMutation` for product catalogs and detail fetching.
- [x] Refactored `src/app/admin/stats/page.tsx`, `src/app/admin/orders/[id]/page.tsx` with `useQuery` and `useMutation`.
- [x] Implemented `src/lib/store/tanstack-store.ts` using `@tanstack/store` and `@tanstack/react-store` with fine-grained selectors and synchronized storage persistence.

---

### Phase 3: Forms & Tables (TanStack Form & TanStack Table) — [COMPLETED]
- [x] Refactored `src/components/admin/ProductEditForm.tsx` using `useForm` from `@tanstack/react-form` with inline field validators.
- [x] Refactored `src/components/AddressForm.tsx` using `useForm` from `@tanstack/react-form` with real-time validation.
- [x] Refactored `src/app/admin/orders/page.tsx` using TanStack Table v9 `createTableHook` with typed columns, sorting, filtering, and pagination.

---

### Phase 4: Virtualization (TanStack Virtual) — [COMPLETED]
- [x] Enhanced `src/components/ProductGrid.tsx` with `@tanstack/react-virtual` row virtualizer for high performance on large product catalogs.

---

### Phase 5: Verification & Quality Assurance — [COMPLETED]
- [x] **Type Check**: `npx tsc --noEmit` passed with 0 errors.
- [x] **Linter & Formatter**: `npx biome check .` passed with 0 errors.
- [x] **Production Build**: `npm run build` compiled successfully via Next.js Turbopack across all 23 routes.
- [x] **Database Verification**: `npm run check-migration` passed with 25 active products.
