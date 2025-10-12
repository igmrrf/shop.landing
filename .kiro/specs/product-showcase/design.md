# Design Document

## Overview

The product showcase application will be built as a modern, responsive web application using Next.js 15, React 19, TypeScript, and Tailwind CSS v4. The application will feature a clean, minimalist design with the primary brand color #612749, showcasing electronic products in an organized, user-friendly interface with integrated WhatsApp communication.

## Architecture

### Technology Stack
- **Frontend Framework**: Next.js 15 with App Router
- **UI Library**: React 19
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript
- **Image Optimization**: Next.js Image component
- **State Management**: React hooks (useState, useEffect)
- **Data Fetching**: Next.js server components and client components as needed

### Application Structure
```
src/
├── app/
│   ├── layout.tsx (root layout with global styles)
│   ├── page.tsx (main product showcase page)
│   ├── product/
│   │   └── [id]/
│   │       └── page.tsx (individual product detail page)
│   └── globals.css (global styles and custom CSS variables)
├── components/
│   ├── ui/ (reusable UI components)
│   ├── ProductGrid.tsx
│   ├── ProductCard.tsx
│   ├── ProductDetail.tsx
│   ├── FilterBar.tsx
│   ├── SearchBar.tsx
│   ├── WhatsAppCTA.tsx
│   └── Header.tsx
├── lib/
│   ├── types.ts (TypeScript interfaces)
│   ├── data.ts (product data and mock API)
│   └── utils.ts (utility functions)
└── public/
    └── products/ (product images)
```

## Components and Interfaces

### Core Data Types

```typescript
interface Product {
  id: string;
  name: string;
  brand: 'Apple' | 'Samsung' | 'Google' | 'LG';
  category: 'mobile' | 'desktop' | 'monitor';
  condition: 'new' | 'used';
  price: number;
  originalPrice?: number; // for used items
  images: string[];
  specifications: Record<string, string>;
  description: string;
  inStock: boolean;
}

interface FilterOptions {
  brands: string[];
  categories: string[];
  conditions: string[];
  priceRange: [number, number];
}
```

### Component Architecture

#### 1. Header Component
- Clean navigation with brand logo
- Search bar integration
- Responsive design with mobile menu
- Uses primary color #612749 for branding

#### 2. ProductGrid Component
- Responsive grid layout (1 col mobile, 2-3 cols tablet, 4+ cols desktop)
- Infinite scroll or pagination
- Loading states and skeleton components
- Empty state handling

#### 3. ProductCard Component
- Product image with hover effects
- Product name, brand, and price
- Condition badge (New/Used)
- Quick view functionality
- Optimized images using Next.js Image component

#### 4. FilterBar Component
- Brand filter checkboxes
- Category filter (Mobile, Desktop, Monitor)
- Condition filter (New/Used)
- Price range slider
- Clear filters functionality
- Collapsible on mobile

#### 5. ProductDetail Component
- Image gallery with zoom functionality
- Detailed specifications table
- Price display with condition information
- WhatsApp contact integration
- Related products section

#### 6. WhatsAppCTA Component
- Floating action button positioned bottom-right
- WhatsApp icon with brand colors
- Pre-filled message generation
- Responsive positioning
- Smooth animations

#### 7. SearchBar Component
- Real-time search functionality
- Search suggestions
- Clear search functionality
- Mobile-optimized input

## Data Models

### Product Data Structure
Products will be stored in a TypeScript file initially, with the following categories:

**Mobile Phones:**
- iPhone models (various generations, new/used)
- Samsung Galaxy series
- Google Pixel series

**Desktops:**
- Apple Mac Studio, Mac Pro, iMac
- Custom builds and workstations

**Monitors:**
- Apple Studio Display, Pro Display XDR
- Samsung professional monitors
- LG UltraWide and professional displays

### Sample Product Data
```typescript
const sampleProduct: Product = {
  id: 'iphone-15-pro-new-001',
  name: 'iPhone 15 Pro',
  brand: 'Apple',
  category: 'mobile',
  condition: 'new',
  price: 999,
  images: ['/products/iphone-15-pro-1.jpg', '/products/iphone-15-pro-2.jpg'],
  specifications: {
    'Storage': '128GB',
    'Color': 'Natural Titanium',
    'Display': '6.1-inch Super Retina XDR',
    'Chip': 'A17 Pro',
    'Camera': '48MP Main + 12MP Ultra Wide + 12MP Telephoto'
  },
  description: 'The most advanced iPhone yet with titanium design and A17 Pro chip.',
  inStock: true
};
```

## User Interface Design

### Color Scheme
- **Primary**: #612749 (deep purple-burgundy)
- **Secondary**: #8B4A6B (lighter variant)
- **Accent**: #E8D5DB (very light tint)
- **Background**: #FFFFFF (white)
- **Text**: #1F2937 (dark gray)
- **Muted**: #6B7280 (medium gray)

### Typography
- **Headings**: Inter or system font stack
- **Body**: Inter or system font stack
- **Monospace**: For specifications and technical details

### Layout Principles
- **Mobile-first responsive design**
- **Generous whitespace** for clean appearance
- **Card-based design** for product display
- **Consistent spacing** using Tailwind's spacing scale
- **Accessible color contrast** ratios

### Visual Hierarchy
1. **Hero section** with featured products
2. **Filter/search bar** for navigation
3. **Product grid** as main content area
4. **Floating WhatsApp CTA** for conversion

## Error Handling

### Client-Side Error Handling
- **Network errors**: Retry mechanisms with user feedback
- **Image loading errors**: Fallback placeholder images
- **Search errors**: Graceful degradation with error messages
- **Filter errors**: Reset to default state with notification

### User Experience Errors
- **No products found**: Helpful messaging with suggestions
- **Out of stock items**: Clear indication and alternative suggestions
- **WhatsApp integration failures**: Fallback to phone number display

### Loading States
- **Skeleton components** during initial load
- **Progressive image loading** with blur placeholders
- **Filter loading states** during search operations
- **Smooth transitions** between states

## Testing Strategy

### Unit Testing
- Component rendering tests
- Utility function tests
- Data transformation tests
- Filter logic tests

### Integration Testing
- Product search functionality
- Filter combinations
- WhatsApp link generation
- Responsive behavior testing

### User Experience Testing
- Mobile device testing across different screen sizes
- WhatsApp integration testing on various devices
- Performance testing for image loading
- Accessibility testing with screen readers

### Performance Testing
- Core Web Vitals monitoring
- Image optimization validation
- Bundle size analysis
- Loading time benchmarks

## WhatsApp Integration

### Message Generation
Pre-filled WhatsApp messages will include:
- Product name and condition
- Price information
- Inquiry type (general interest, specific questions)
- Business contact information

### URL Structure
```
https://wa.me/[PHONE_NUMBER]?text=[ENCODED_MESSAGE]
```

### Message Templates
- **General inquiry**: "Hi! I'm interested in the [Product Name] ([Condition]) listed for $[Price]. Is it still available?"
- **Specific product**: "Hello! I'd like to know more about the [Product Name]. Can you provide more details?"

## Responsive Design Strategy

### Breakpoints (Tailwind CSS v4)
- **Mobile**: < 640px (1 column grid)
- **Tablet**: 640px - 1024px (2-3 column grid)
- **Desktop**: > 1024px (4+ column grid)
- **Large Desktop**: > 1280px (5+ column grid)

### Mobile Optimizations
- Touch-friendly button sizes (minimum 44px)
- Swipeable image galleries
- Collapsible filters
- Optimized floating CTA positioning

### Performance Optimizations
- Next.js Image component for automatic optimization
- Lazy loading for product images
- Code splitting for better initial load times
- Efficient re-rendering with React.memo where appropriate