# Design Document

## Overview

This design document outlines the implementation of global state management with browser database persistence and shopping cart functionality for the Hikari product showcase e-commerce application. The solution will provide a centralized state management system using React Context with browser-based persistence (IndexedDB/localStorage), cart functionality, mobile-responsive UI improvements, and enhanced branding.

## Architecture

### State Management Architecture

```mermaid
graph TB
    A[React Components] --> B[Global State Context]
    B --> C[State Reducers]
    B --> D[Persistence Layer]
    D --> E[IndexedDB]
    D --> F[localStorage Fallback]
    C --> G[Cart State]
    C --> H[User Preferences State]
    C --> I[UI State]
    
    J[WhatsApp Integration] --> G
    K[Filter Components] --> H
    L[Mobile Navigation] --> I
```

### Component Hierarchy

```mermaid
graph TD
    A[App Layout] --> B[Global State Provider]
    B --> C[Header with Cart Icon]
    B --> D[Main Content]
    B --> E[Footer]
    B --> F[Cart Sidebar/Modal]
    
    C --> G[Mobile Navigation Overlay]
    D --> H[Product Components]
    D --> I[Filter Components]
    F --> J[Cart Items]
    F --> K[WhatsApp CTA]
```

## Components and Interfaces

### 1. Global State Management

#### State Structure
```typescript
interface GlobalState {
  cart: CartState;
  userPreferences: UserPreferencesState;
  ui: UIState;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
}

interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  addedAt: Date;
}

interface UserPreferencesState {
  filters: FilterOptions;
  sortBy: SortOption;
  viewMode: 'grid' | 'list';
  lastVisited: Date;
}

interface UIState {
  isMobileMenuOpen: boolean;
  isFilterPanelOpen: boolean;
  isCartOpen: boolean;
  notifications: Notification[];
}
```

#### Context Provider
```typescript
interface GlobalStateContextType {
  state: GlobalState;
  dispatch: React.Dispatch<GlobalStateAction>;
  
  // Cart actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // UI actions
  toggleCart: () => void;
  toggleMobileMenu: () => void;
  toggleFilterPanel: () => void;
  
  // Preferences actions
  updateFilters: (filters: FilterOptions) => void;
  updateSortBy: (sortBy: SortOption) => void;
}
```

### 2. Persistence Layer

#### Storage Interface
```typescript
interface StorageAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
}

class IndexedDBAdapter implements StorageAdapter {
  private dbName = 'hikari-store';
  private version = 1;
  
  // Implementation with IndexedDB
}

class LocalStorageAdapter implements StorageAdapter {
  // Fallback implementation with localStorage
}
```

### 3. Cart Components

#### Cart Sidebar/Modal
```typescript
interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CartItemComponentProps {
  item: CartItem;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}
```

#### Cart Icon with Badge
```typescript
interface CartIconProps {
  itemCount: number;
  onClick: () => void;
  className?: string;
}
```

### 4. Enhanced Header Component

#### Updated Header with Cart
```typescript
interface HeaderProps {
  // Existing props plus cart integration
}

// Header will include:
// - Hikari branding
// - Mobile navigation overlay (not pushing content)
// - Cart icon with item count badge
// - Responsive navigation
```

### 5. Footer Component

#### Company Information Footer
```typescript
interface FooterProps {
  companyInfo: CompanyInfo;
}

interface CompanyInfo {
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  businessHours: BusinessHours;
  socialMedia: SocialMediaLinks;
}
```

### 6. Mobile Responsive Improvements

#### Filter Panel Mobile Behavior
- Default closed state on mobile
- Overlay positioning when opened
- Touch-friendly interactions

#### Navigation Overlay
- Absolute positioning over content
- Backdrop blur/overlay
- No content displacement

## Data Models

### Enhanced Product Interface
```typescript
// Extending existing Product interface
interface Product {
  // ... existing properties
  cartQuantity?: number; // For cart display
  lastViewed?: Date; // For user preferences
}
```

### Cart Data Model
```typescript
interface CartData {
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
  version: number; // For data migration
}
```

### User Preferences Data Model
```typescript
interface UserPreferencesData {
  filters: FilterOptions;
  sortBy: SortOption;
  viewMode: 'grid' | 'list';
  recentlyViewed: string[]; // Product IDs
  favoriteCategories: string[];
  lastVisited: Date;
  version: number;
}
```

### WhatsApp Integration Enhancement
```typescript
interface WhatsAppCartMessage {
  type: 'cart';
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    condition: string;
  }>;
  totalItems: number;
  totalPrice: number;
  currency: string;
}
```

## Error Handling

### Storage Error Handling
```typescript
class StorageError extends Error {
  constructor(
    message: string,
    public code: 'QUOTA_EXCEEDED' | 'UNAVAILABLE' | 'CORRUPTED' | 'UNKNOWN'
  ) {
    super(message);
  }
}

interface ErrorRecoveryStrategy {
  onQuotaExceeded: () => void; // Clear old data
  onStorageUnavailable: () => void; // Use memory-only mode
  onDataCorrupted: () => void; // Reset to defaults
}
```

### Cart Error Scenarios
- Product no longer available
- Price changes since added to cart
- Storage quota exceeded
- Network connectivity issues

### User Preference Error Scenarios
- Invalid filter combinations
- Corrupted preference data
- Migration between app versions

## Testing Strategy

### Unit Testing
- State reducers and actions
- Storage adapters (IndexedDB and localStorage)
- Cart calculations and validations
- WhatsApp message formatting

### Integration Testing
- Cart persistence across browser sessions
- Filter state restoration
- Mobile navigation behavior
- WhatsApp integration with cart data

### Component Testing
- Cart sidebar interactions
- Mobile filter panel behavior
- Header cart icon updates
- Footer rendering with company data

### End-to-End Testing
- Complete cart workflow (add, modify, checkout via WhatsApp)
- Mobile navigation and filter interactions
- Cross-browser persistence testing
- Performance testing with large carts

## Implementation Details

### State Management Flow
1. **Initialization**: Load persisted state from storage on app start
2. **State Updates**: Dispatch actions through context
3. **Persistence**: Automatically save state changes to storage
4. **Error Recovery**: Handle storage failures gracefully

### Mobile-First Responsive Design
- Filter panel: Collapsed by default on mobile, overlay when open
- Navigation: Absolute positioned dropdown, no content shift
- Cart: Slide-in sidebar on mobile, modal on desktop
- Touch targets: Minimum 44px for mobile interactions

### Performance Optimizations
- Debounced storage writes
- Memoized selectors for derived state
- Lazy loading of cart components
- Optimistic UI updates

### Browser Compatibility
- IndexedDB support with localStorage fallback
- Modern browser features with polyfills
- Progressive enhancement approach

### SEO and Branding Enhancements
- Updated favicon with Hikari branding
- Open Graph images for social sharing
- Structured data for products
- Meta tags optimization

### WhatsApp Integration Enhancement
- Cart summary in WhatsApp messages
- Formatted product lists with quantities and prices
- Total calculation display
- Professional message formatting

## Security Considerations

### Data Privacy
- No sensitive data stored in browser storage
- Cart data is local-only until WhatsApp sharing
- User preferences are device-specific

### Input Validation
- Quantity limits and validation
- Product availability checks
- Price consistency validation

### XSS Prevention
- Sanitized user inputs
- Safe HTML rendering
- Content Security Policy headers

## Accessibility

### ARIA Labels and Roles
- Cart icon with screen reader text
- Filter panel accessibility
- Mobile navigation keyboard support

### Keyboard Navigation
- Tab order for cart interactions
- Escape key to close modals/sidebars
- Enter/Space for button interactions

### Screen Reader Support
- Cart item count announcements
- Filter state changes
- Loading and error states

## Performance Metrics

### Core Web Vitals
- Maintain current LCP scores
- Minimize CLS from cart/navigation interactions
- Optimize FID for cart interactions

### Storage Performance
- IndexedDB read/write benchmarks
- Memory usage monitoring
- Storage quota management

### Mobile Performance
- Touch response times
- Animation frame rates
- Battery usage optimization