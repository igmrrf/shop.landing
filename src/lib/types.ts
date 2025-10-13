export interface Product {
  id: string;
  slug?: string; // Optional for mock data, required in database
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
  quantity?: number; // Optional for backward compatibility with mock data
}

export interface FilterOptions {
  brands: string[];
  categories: string[];
  conditions: string[];
  priceRange: [number, number];
}

// Additional interfaces for component props and state management
export interface SearchState {
  query: string;
  filters: FilterOptions;
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest';
}

export interface WhatsAppMessage {
  productId?: string;
  productName?: string;
  price?: number;
  condition?: string;
  messageType: 'general' | 'product-specific' | 'cart';
  cartItems?: Array<{
    product: Product;
    quantity: number;
  }>;
  totalPrice?: number;
  totalItems?: number;
}

export interface ProductCardProps {
  product: Product;
  onProductClick?: (product: Product) => void;
}

export interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  onProductClick?: (product: Product) => void;
}

export interface FilterBarProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClearFilters: () => void;
}

export interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
}