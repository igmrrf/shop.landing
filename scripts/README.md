# Database Migration & Management Scripts

This directory contains scripts for managing database operations using **Drizzle ORM**.

## Database Scripts Overview

### Available Scripts

1. **Setup Database**: `npm run setup-db`
   - Verifies PostgreSQL connection and schema integrity.
2. **Migrate Demo Data**: `npm run migrate-demo-data`
   - Transfers initial demo products from `src/lib/data/products.ts` into PostgreSQL with unique SEO slugs.
3. **Check Migration**: `npm run check-migration`
   - Inspects table counts, stock health, price distributions, and latest entries.
4. **Reset Database**: `npm run reset-db`
   - Clears products table safely with verification.
5. **Schema Push**: `npm run db:push`
   - Synchronizes Drizzle schema (`src/lib/db/schema.ts`) with PostgreSQL.
6. **Drizzle Studio**: `npm run db:studio`
   - Opens Drizzle Studio browser interface for database inspection.

### Prerequisites
1. Ensure your `.env` or `.env.local` contains a valid `DATABASE_URL` (e.g., Neon PostgreSQL).
2. Install dependencies: `npm install`.
3. Push schema to database: `npm run db:push`.
4. Verify setup: `npm run setup-db`.

### Quick Setup Workflow
```bash
npm install
npm run db:push
npm run setup-db
npm run migrate-demo-data
npm run check-migration
```