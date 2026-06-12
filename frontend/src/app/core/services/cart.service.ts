import { Injectable, signal, computed } from '@angular/core';
import { Product } from './products.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  readonly items = signal<CartItem[]>(this.loadCartFromStorage());

  readonly itemCount = computed(() =>
    this.items().reduce((acc, item) => acc + item.quantity, 0)
  );

  readonly total = computed(() =>
    this.items().reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  );

  private saveCartToStorage(items: CartItem[]): void {
    localStorage.setItem('cart', JSON.stringify(items));
  }

  private loadCartFromStorage(): CartItem[] {
    const saved = localStorage.getItem('cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  addToCart(product: Product, quantity = 1): boolean {
    const currentItems = this.items();
    const existing = currentItems.find((item) => item.product.id === product.id);

    if (existing) {
      const newQty = existing.quantity + quantity;
      if (newQty > product.stock) {
        return false; // Not enough stock
      }
      const updated = currentItems.map((item) =>
        item.product.id === product.id ? { ...item, quantity: newQty } : item
      );
      this.items.set(updated);
      this.saveCartToStorage(updated);
    } else {
      if (quantity > product.stock) {
        return false; // Not enough stock
      }
      const updated = [...currentItems, { product, quantity }];
      this.items.set(updated);
      this.saveCartToStorage(updated);
    }
    return true;
  }

  removeFromCart(productId: number): void {
    const updated = this.items().filter((item) => item.product.id !== productId);
    this.items.set(updated);
    this.saveCartToStorage(updated);
  }

  updateQuantity(productId: number, quantity: number): boolean {
    const currentItems = this.items();
    const existing = currentItems.find((item) => item.product.id === productId);

    if (!existing) return false;

    if (quantity <= 0) {
      this.removeFromCart(productId);
      return true;
    }

    if (quantity > existing.product.stock) {
      return false; // Not enough stock
    }

    const updated = currentItems.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    this.items.set(updated);
    this.saveCartToStorage(updated);
    return true;
  }

  clearCart(): void {
    this.items.set([]);
    this.saveCartToStorage([]);
  }
}
