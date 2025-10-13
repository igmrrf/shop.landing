# Implementation Plan

- [x] 1. Set up Prisma ORM with existing Neon PostgreSQL database
  - Install Prisma and PostgreSQL dependencies
  - Configure Prisma with existing Neon database connection string from .env.local
  - Create Prisma schema with Product model
  - Generate Prisma client and run initial migration
  - _Requirements: 1.1, 4.1, 4.3_

- [x] 2. Create database migration script for demo data
  - [x] 2.1 Create migration API endpoint to transfer demo data to database
    - Write API route that reads current demo data
    - Insert demo data into Neon PostgreSQL using Prisma
    - Add quantity field (default to 1) for existing products
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 2.2 Update product data service to use database
    - Replace mock data imports with Prisma database queries
    - Update getAllProducts function to fetch from database
    - Update getProductById function to use database
    - _Requirements: 1.2, 7.3_

- [x] 3. Create basic product API endpoints
  - [x] 3.1 Implement GET /api/products endpoint
    - Create API route to fetch all products from database
    - Add basic filtering support for inStock products
    - Return products in same format as current mock data
    - _Requirements: 1.2, 1.4_

  - [x] 3.2 Implement GET /api/products/[id] endpoint
    - Create API route to fetch single product by ID
    - Handle product not found cases
    - _Requirements: 1.2_

  - [x] 3.3 Implement PUT /api/products/[id] endpoint
    - Create API route to update product information
    - Add basic validation for required fields
    - Handle quantity updates and stock status changes
    - _Requirements: 2.2, 2.4, 3.1, 3.2, 3.4_

- [ ] 4. Update admin interface to use database
  - [ ] 4.1 Enhance product edit form with database integration
    - Update edit page to fetch product data from API instead of mock data
    - Add quantity input field to the form
    - Add stock toggle checkbox functionality
    - Connect form submission to PUT API endpoint
    - _Requirements: 2.1, 2.2, 3.1, 3.2, 5.1, 5.2_

  - [ ] 4.2 Add real-time feedback for admin operations
    - Display success/error messages after product updates
    - Show loading states during API calls
    - Add form validation feedback
    - _Requirements: 5.2, 8.3_

- [ ] 5. Create admin statistics page
  - [ ] 5.1 Implement GET /api/admin/stats endpoint
    - Create API route to calculate product statistics
    - Count total products, products by brand, category, condition
    - Calculate total inventory value and stock status overview
    - _Requirements: 5.1_

  - [ ] 5.2 Create admin statistics dashboard page
    - Create new admin page at /admin/stats
    - Display product counts by brand, category, condition
    - Show total inventory value and stock status
    - Add navigation link from main admin area
    - _Requirements: 5.1, 5.2_

- [ ] 6. Set up UploadThing for image uploads
  - [ ] 6.1 Configure UploadThing integration
    - Install UploadThing dependencies
    - Set up UploadThing configuration and API keys
    - Create UploadThing API route
    - _Requirements: 6.6_

  - [ ] 6.2 Add image upload to product edit form
    - Replace URL input fields with UploadThing upload components
    - Handle image upload success and error states
    - Update product images array with UploadThing URLs
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 7. Update product display components to use database
  - [ ] 7.1 Update main product showcase to fetch from database
    - Modify home page to call /api/products instead of using mock data
    - Update product filtering to work with database queries
    - Ensure only inStock products are displayed
    - _Requirements: 1.2, 1.4_

  - [ ] 7.2 Update product detail pages to use database
    - Modify product detail page to fetch from /api/products/[id]
    - Handle product not found cases appropriately
    - _Requirements: 1.2_

- [ ] 8. Add error handling and validation
  - [ ] 8.1 Implement database connection error handling
    - Add try-catch blocks around database operations
    - Display user-friendly error messages for connection failures
    - _Requirements: 8.1, 8.2_

  - [ ] 8.2 Add form validation for admin interface
    - Validate required fields before submission
    - Display field-level error messages
    - Prevent invalid data from being saved
    - _Requirements: 8.3_