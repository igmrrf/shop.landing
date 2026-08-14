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
  messageType: 'general' | 'product-specific' | 'cart' | 'custom';
  customText?: string;
  cartItems?: Array<{
    product: Product;
    quantity: number;
  }>;
  totalPrice?: number;
  totalItems?: number;
}

// Checkout and Order interfaces
export interface Address {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface OrderItem {
  id?: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id?: string;
  orderNumber: string;
  customerId?: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentReference?: string;
  shippingAddress: Address;
  billingAddress?: Address;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CheckoutState {
  step: 'shipping' | 'payment' | 'confirmation';
  shippingAddress: Address | null;
  billingAddress: Address | null;
  useSameAddress: boolean;
  paymentMethod: 'paystack' | null;
  paymentReference: string | null;
  order: Order | null;
  isProcessing: boolean;
  errors: {
    shipping?: string;
    billing?: string;
    payment?: string;
    general?: string;
  };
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
