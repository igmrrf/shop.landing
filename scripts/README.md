# Database Migration Scripts

This directory contains scripts for managing database operations.

## Demo Data Migration

### Overview
The `migrate-demo-data.ts` script transfers the demo product data from `src/lib/data/products.ts` to your Neon PostgreSQL database.

### Prerequisites
1. Ensure your `.env` file contains a valid `DATABASE_URL` for your Neon PostgreSQL database
2. Install dependencies: `npm install`
3. Generate Prisma client: `npx prisma generate`
4. Push database schema: `npm run db:push`
5. Verify setup: `npm run setup-db`

### Quick Setup
```bash
# Complete setup process
npm install
npx prisma generate
npm run db:push
npm run setup-db
npm run migrate-demo-data
```

### Usage

#### Option 1: Using npm script (Recommended)
```bash
npm run migrate-demo-data
```

#### Option 2: Direct execution
```bash
npx tsx scripts/migrate-demo-data.ts
```

### What the script does
1. **Connection Check**: Verifies database connectivity
2. **Duplicate Prevention**: Checks if products already exist to prevent duplicates
3. **Data Transformation**: Converts demo data to match database schema
4. **Slug Generation**: Creates URL-friendly slugs from existing product IDs
5. **Auto-ID Generation**: Lets database generate unique IDs automatically
6. **Batch Insert**: Uses Prisma transactions for data integrity
7. **Progress Tracking**: Shows real-time progress during migration
8. **Verification**: Confirms successful migration with statistics
9. **Breakdown Analysis**: Shows products by brand and category

### Expected Output
```
🚀 Starting demo data migration...

📡 Checking database connection...
✅ Database connection successful

🔍 Checking existing products...
✅ Database is empty, proceeding with migration

🔄 Transforming demo data...
📦 Prepared 25 products for migration

💾 Inserting products into database...
   📝 Inserted 5/25 products
   📝 Inserted 10/25 products
   📝 Inserted 15/25 products
   📝 Inserted 20/25 products
   📝 Inserted 25/25 products

✅ Migration completed successfully!
📊 Statistics:
   • Products migrated: 25
   • Time taken: 2.34 seconds
   • Average time per product: 94ms

🔍 Verifying migration...
✅ Verification complete:
   • Total products in database: 25
   • In stock: 25
   • Out of stock: 0

📈 Breakdown by brand:
   • Apple: 8 products
   • Google: 4 products
   • LG: 5 products
   • Samsung: 8 products

📈 Breakdown by category:
   • desktop: 4 products
   • mobile: 12 products
   • monitor: 9 products

🎉 Demo data migration completed successfully!

🔌 Database connection closed
```

### Error Handling
The script includes comprehensive error handling for common issues:

- **Database Connection Errors**: Provides troubleshooting tips for connection issues
- **Schema Errors**: Suggests running schema setup commands
- **Duplicate Data**: Prevents accidental duplicate insertions
- **Graceful Interruption**: Handles Ctrl+C and termination signals properly

### Troubleshooting

#### Database Connection Issues
```bash
# Check if your database schema is set up
npm run db:push

# Open Prisma Studio to inspect your database
npm run db:studio
```

#### Environment Variables
Ensure your `.env` file contains:
```env
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require"
```

#### Schema Issues
If you get schema-related errors:
```bash
# Reset and push schema
npx prisma db push --force-reset
```

### Alternative: API Endpoint Migration
You can also use the API endpoint for migration:
```bash
# Start your Next.js development server
npm run dev

# Call the migration endpoint
curl -X POST http://localhost:3000/api/migrate-demo-data
```

### New Features Added

#### Auto-Generated IDs and Slugs
- **Database-Generated IDs**: Products now use auto-generated database IDs instead of hardcoded ones
- **URL-Friendly Slugs**: Each product gets a unique slug for SEO-friendly URLs
- **Slug Generation**: For existing products, slugs are created from the original ID
- **Future Products**: New products will have slugs generated from name + brand + key specifications

#### CRUD Operations
- **Create Product**: `createProduct()` - Auto-generates slug from name, brand, and specifications
- **Update Product**: `updateProduct()` - Regenerates slug if name/brand/specs change
- **Delete Product**: `deleteProduct()` - Removes product by ID
- **Get by Slug**: `getProductBySlug()` - Fetch products using SEO-friendly URLs

### Next Steps
After successful migration:
1. Your application will now use database data instead of mock data
2. Products have auto-generated IDs and SEO-friendly slugs
3. You can manage products through the admin interface using CRUD operations
4. All product operations will persist to the database
5. Use Prisma Studio (`npm run db:studio`) to inspect and manage data
6. Product URLs can now use slugs instead of IDs for better SEO