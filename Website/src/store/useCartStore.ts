import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '../types/index';

interface CartState {
  cart: CartItem[];
  addToCart: (product: Product, color: string, size: string) => boolean;
  removeFromCart: (id: string, color: string, size: string) => void;
  updateQuantity: (id: string, color: string, size: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      
      addToCart: (product, color, size) => {
        const state = get();
        const existing = state.cart.find(
          (item) => item.id === product.id && item.selectedColor === color && item.selectedSize === size
        );
        
        const currentQtyInCart = existing ? existing.quantity : 0;
        const targetSku = product.skus?.find(s => s.color === color && s.size === size);
        const availableStock = targetSku?.stock || 0;
        
        if (currentQtyInCart + 1 > availableStock) {
          return false;
        }

        if (existing) {
          set({
            cart: state.cart.map((item) =>
              item === existing ? { ...item, quantity: item.quantity + 1 } : item
            ),
          });
        } else {
          set({
            cart: [...state.cart, { ...product, selectedColor: color, selectedSize: size, quantity: 1 }],
          });
        }
        return true;
      },
      
      removeFromCart: (id, color, size) => {
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.id === id && item.selectedColor === color && item.selectedSize === size)
          ),
        }));
      },
      
      updateQuantity: (id, color, size, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(id, color, size);
          return;
        }
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === id && item.selectedColor === color && item.selectedSize === size
              ? { ...item, quantity }
              : item
          ),
        }));
      },
      
      clearCart: () => set({ cart: [] }),
      
      getCartTotal: () => {
        return get().cart.reduce((total, item) => total + item.price * item.quantity, 0);
      },
      
      getCartCount: () => {
        return get().cart.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
