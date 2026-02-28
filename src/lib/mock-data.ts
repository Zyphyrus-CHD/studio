import { Product, User } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Premium Wireless Headphones', sku: 'ELEC-001', category: 'Electronics', price: 199.99, stock: 15 },
  { id: '2', name: 'Smart Fitness Watch', sku: 'ELEC-002', category: 'Electronics', price: 149.50, stock: 3 },
  { id: '3', name: 'Organic Cotton T-Shirt', sku: 'APPA-001', category: 'Apparel', price: 25.00, stock: 45 },
  { id: '4', name: 'Stainless Steel Water Bottle', sku: 'HOME-001', category: 'Home & Living', price: 32.00, stock: 4 },
  { id: '5', name: 'Ergonomic Office Chair', sku: 'HOME-002', category: 'Home & Living', price: 289.00, stock: 8 },
  { id: '6', name: 'Coffee Beans (500g)', sku: 'GROC-001', category: 'Groceries', price: 18.99, stock: 22 },
];

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Alex Admin',
  role: 'Admin',
};