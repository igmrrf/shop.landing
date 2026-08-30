# Global State Management

This directory contains the global state management system for the Premtech product showcase application.

## Structure

- `types.ts` - TypeScript interfaces and types for the global state
- `reducers.ts` - State reducers for cart, user preferences, and UI state
- `context.tsx` - React context provider and custom hooks
- `index.ts` - Main exports for the store

## Usage

### 1. Wrap your app with the GlobalStateProvider

```tsx
import { GlobalStateProvider } from '@/lib/store';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <GlobalStateProvider>
          {children}
        </GlobalStateProvider>
      </body>
    </html>
  );
}
```

### 2. Use the global state in components

```tsx
import { useGlobalState } from '@/lib/store';

export default function CartIcon() {
  const { state, addToCart, toggleCart } = useGlobalState();
  
  return (
    <button 
      onClick={toggleCart}
      className="relative"
    >
      <ShoppingCartIcon />
      {state.cart.totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full text-xs px-1">
          {state.cart.totalItems}
        </span>
      )}
    </button>
  );
}
```

### 3. Cart operations

```tsx
import { useGlobalState } from '@/lib/store';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, addNotification } = useGlobalState();
  
  const handleAddToCart = () => {
    addToCart(product, 1);
    addNotification({
      type: 'success',
      message: `${product.name} added to cart!`,
      duration: 3000,
    });
  };
  
  return (
    <div>
      <h3>{product.name}</h3>
      <button onClick={handleAddToCart}>
        Add to Cart
      </button>
    </div>
  );
}
```

### 4. Filter and preferences management

```tsx
import { useGlobalState } from '@/lib/store';

export default function FilterBar() {
  const { state, updateFilters, updateSortBy } = useGlobalState();
  
  const handleBrandFilter = (brands: string[]) => {
    updateFilters({
      ...state.userPreferences.filters,
      brands,
    });
  };
  
  return (
    <div>
      {/* Filter UI */}
    </div>
  );
}
```

## Features

### Cart Management
- Add/remove items
- Update quantities
- Calculate totals
- Persist cart state

### User Preferences
- Filter settings
- Sort preferences
- Recently viewed products
- Favorite categories

### UI State
- Mobile menu state
- Filter panel state
- Cart sidebar state
- Notifications
- Loading states

### Notifications
- Success/error/warning/info messages
- Auto-dismiss after duration
- Manual dismiss capability

## State Structure

```typescript
interface GlobalState {
  cart: {
    items: CartItem[];
    totalItems: number;
    totalPrice: number;
    isOpen: boolean;
  };
  userPreferences: {
    filters: FilterOptions;
    sortBy: SortOption;
    viewMode: ViewMode;
    recentlyViewed: string[];
    favoriteCategories: string[];
    lastVisited: Date;
  };
  ui: {
    isMobileMenuOpen: boolean;
    isFilterPanelOpen: boolean;
    isCartOpen: boolean;
    notifications: Notification[];
    isLoading: boolean;
  };
}
```

## Next Steps

1. Integrate with browser storage persistence (IndexedDB/localStorage)
2. Add cart sidebar/modal components
3. Implement notification display component
4. Add state hydration on app startup
5. Connect with existing filter and search components