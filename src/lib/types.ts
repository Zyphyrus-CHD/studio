export type ProductCategory = 'Electronics' | 'Apparel' | 'Home & Living' | 'Groceries' | 'Accessories';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type PaymentMethod = 'Cash' | 'Card';

export interface Sale {
  id: string;
  timestamp: Date;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  cashierId: string;
}

export type UserRole = 'Admin' | 'Cashier';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}