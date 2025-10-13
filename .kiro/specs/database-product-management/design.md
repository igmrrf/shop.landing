# Design Document

## Overview

This design implements a simple PostgreSQL database-backed product management system to replace the current mock data approach. The system will use Prisma ORM for database operations and include a basic admin interface for product management. UploadThing will handle image uploads, and the existing demo data will be migrated to seed the initial database.

## Architecture

### Database Layer
- **Neon Serverless PostgreSQL**: Primary data store for all product information
- **Prisma ORM**: Simple database client with schema management

### API Layer
- **Next.js API Routes**: Basic endpoints for product operations
- **Server Actions**: Simple form submissions for admin operations

### Frontend Layer
- **Updated Admin Interface**: Enhanced product edit form with database integration
- **Product Display**: Updated components to fetch from database
- **Image Upload**: Basic UploadThing integration

## Components and Interfaces

### Database Schema (Prisma)

```prisma
model Product {
  id            String   @id @default(cuid())
  name          String
  brand         String
  category      String
  condition     String
  price         Float
  originalPrice Float?
  images        String[]
  specifications Json
  description   String
  inStock       Boolean  @default(true)
  quantity      Int      @default(1)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

### API Endpoints

#### Basic Product Operations
- `GET /api/products` - Fetch all products
- `GET /api/products/[id]` - Fetch single product
- `PUT /api/products/[id]` - Update product
- `GET /api/admin/stats` - Get product statistics
- `POST /api/migrate-demo-data` - Migrate existing demo data

### Updated Components

#### Enhanced Product Edit Form
- Add quantity field to existing form
- Add stock toggle functionality
- Connect form to database API instead of mock data

#### Admin Statistics Page
- Display total products count
- Show products by brand, category, and condition
- Display stock status overview
- Show total inventory value

#### Database Product Service
- Simple functions to get and update products from database
- Replace mock data imports with database queries
- Add statistics aggregation functions

## Data Models

### Product Model (Updated)
- Add `quantity` field to existing Product interface
- Keep all existing fields for compatibility
- Database will store the same structure as current mock data

## Error Handling

### Basic Error Handling
- Simple error messages for database connection issues
- Form validation for required fields
- Basic error display in admin interface

## Testing Strategy

### Simple Testing Approach
- Manual testing of admin interface
- Basic API endpoint testing
- Verify data migration works correctly

## Implementation Approach

### Simple Implementation Steps
1. Set up Neon serverless PostgreSQL database and Prisma
2. Create basic API endpoints for products
3. Migrate demo data to database
4. Update admin interface to use database
5. Add UploadThing for image uploads
6. Update product display components to use database