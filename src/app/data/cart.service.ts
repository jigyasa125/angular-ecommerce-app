import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from './cart.models';

const CART_STORAGE_KEY = 'my-angular17-app.cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly cartState = signal<CartItem[]>(this.restore());

  readonly items = this.cartState.asReadonly();
  readonly itemCount = computed(() => this.cartState().reduce((total, item) => total + item.quantity, 0));
  readonly subtotal = computed(() => this.cartState().reduce((total, item) => total + item.price * item.quantity, 0));

  add(item: CartItem, quantity = 1): void {
    this.cartState.update((items) => {
      const existing = items.find((cartItem) => cartItem.productId === item.productId);

      if (!existing) {
        return [...items, { ...item, quantity: Math.min(quantity, item.stock || quantity) }];
      }

      return items.map((cartItem) =>
        cartItem.productId === item.productId
          ? { ...cartItem, quantity: Math.min(cartItem.quantity + quantity, cartItem.stock) }
          : cartItem
      );
    });

    this.persist();
  }

  updateQuantity(productId: number, quantity: number): void {
    this.cartState.update((items) =>
      items
        .map((item) => (item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) } : item))
        .filter((item) => item.quantity > 0)
    );
    this.persist();
  }

  remove(productId: number): void {
    this.cartState.update((items) => items.filter((item) => item.productId !== productId));
    this.persist();
  }

  clear(): void {
    this.cartState.set([]);
    this.persist();
  }

  private persist(): void {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cartState()));
  }

  private restore(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);

      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
