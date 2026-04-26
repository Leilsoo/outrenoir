// Types globaux OUTRENOIR

import { Role, OrderStatus, PaymentStatus } from '@prisma/client';

// ─── Utilisateur ────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: Role;
  createdAt: Date;
}

// ─── Produit ─────────────────────────────────────────────────

export interface ProductImage {
  id: string;
  url: string;
  alt: string | null;
  position: number;
}

export interface ProductSize {
  id: string;
  name: string;
  label: string;
  order: number;
}

export interface ProductColor {
  id: string;
  name: string;
  label: string;
  hex: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size?: ProductSize | null;
  color?: ProductColor | null;
  price?: number | null;
  inventory?: InventoryItem[];
}

export interface InventoryItem {
  id: string;
  quantity: number;
  reserved: number;
  threshold: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ProductCollection {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  price: number;
  comparePrice: number | null;
  sku: string;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  material: string | null;
  care: string | null;
  tags: string[];
  category: ProductCategory;
  collection: ProductCollection | null;
  images: ProductImage[];
  variants: ProductVariant[];
  _count?: { reviews: number };
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  isNew: boolean;
  isFeatured: boolean;
  images: ProductImage[];
  category: ProductCategory;
  collection: ProductCollection | null;
}

// ─── Panier ──────────────────────────────────────────────────

export interface CartItemType {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    images: ProductImage[];
  };
  variant?: {
    id: string;
    size?: ProductSize | null;
    color?: ProductColor | null;
  } | null;
}

// Zustand cart state
export interface CartState {
  items: LocalCartItem[];
  addItem: (item: LocalCartItem) => void;
  removeItem: (id: string, variantId?: string | null) => void;
  updateQuantity: (id: string, variantId: string | null | undefined, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  itemCount: () => number;
}

export interface LocalCartItem {
  productId: string;
  variantId: string | null;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    size?: string | null;
    color?: string | null;
  };
}

// ─── Commande ─────────────────────────────────────────────────

export interface OrderItemType {
  id: string;
  productName: string;
  variantInfo: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
  product: {
    slug: string;
    images: ProductImage[];
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  items: OrderItemType[];
  shippingMethod: string | null;
  trackingNumber: string | null;
  createdAt: Date;
}

// ─── Adresse ─────────────────────────────────────────────────

export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  company: string | null;
  address1: string;
  address2: string | null;
  city: string;
  state: string | null;
  zipCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
}

// ─── Checkout ─────────────────────────────────────────────────

export interface CheckoutFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  zipCode: string;
  country: string;
  shippingMethod: 'standard' | 'express' | 'premium';
}

// ─── Admin ────────────────────────────────────────────────────

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  pendingOrders: number;
  lowStockProducts: number;
  revenueByMonth: { month: string; revenue: number }[];
  ordersByStatus: { status: OrderStatus; count: number }[];
}

// ─── Filtres boutique ─────────────────────────────────────────

export interface ShopFilters {
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  sort?: 'price-asc' | 'price-desc' | 'newest' | 'popular';
  page?: number;
  limit?: number;
  search?: string;
}

// ─── NextAuth augmentation ────────────────────────────────────

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role: string;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
  }
}

export { Role, OrderStatus, PaymentStatus };
