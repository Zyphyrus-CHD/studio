"use client"

import { useState, useEffect } from 'react';
import { Product, CartItem, Sale, PaymentMethod } from './types';
import { INITIAL_PRODUCTS } from './mock-data';

export function usePOSStore() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  // Load initial data
  useEffect(() => {
    const savedProducts = localStorage.getItem('rf_products');
    const savedSales = localStorage.getItem('rf_sales');
    
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      setProducts(INITIAL_PRODUCTS);
    }

    if (savedSales) {
      setSales(JSON.parse(savedSales).map((s: any) => ({ ...s, timestamp: new Date(s.timestamp) })));
    }
  }, []);

  // Persist products
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('rf_products', JSON.stringify(products));
    }
  }, [products]);

  // Persist sales
  useEffect(() => {
    if (sales.length > 0) {
      localStorage.setItem('rf_sales', JSON.stringify(sales));
    }
  }, [sales]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const product = products.find(p => p.id === productId);
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (product && newQty > product.stock) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const completeSale = (paymentMethod: PaymentMethod) => {
    if (cart.length === 0) return;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      timestamp: new Date(),
      items: [...cart],
      subtotal,
      tax,
      total,
      paymentMethod,
      cashierId: 'u1',
    };

    // Update stock levels
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(item => item.id === p.id);
      if (cartItem) {
        return { ...p, stock: p.stock - cartItem.quantity };
      }
      return p;
    }));

    setSales(prev => [newSale, ...prev]);
    clearCart();
    return newSale;
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: Math.random().toString(36).substr(2, 9) };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  return {
    products,
    cart,
    sales,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    completeSale,
    addProduct,
    updateProduct,
  };
}