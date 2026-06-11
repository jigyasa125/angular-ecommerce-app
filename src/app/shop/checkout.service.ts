import { Injectable, computed, inject, signal } from '@angular/core';
import { CartService } from '../data/cart.service';

const CHECKOUT_STORAGE_KEY = 'my-angular17-app.checkout';

interface CheckoutState {
  deliverySaved: boolean;
  paymentSaved: boolean;
  confirmationId: string | null;
}

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly cartService = inject(CartService);
  private readonly state = signal<CheckoutState>(this.restore());

  readonly deliverySaved = computed(() => this.state().deliverySaved);
  readonly paymentSaved = computed(() => this.state().paymentSaved);
  readonly confirmationId = computed(() => this.state().confirmationId);

  canAccessStep(step: number): boolean {
    if (step <= 1) {
      return true;
    }

    if (step === 2) {
      return this.cartService.itemCount() > 0;
    }

    return this.cartService.itemCount() > 0 && this.deliverySaved();
  }

  markDeliverySaved(): void {
    this.state.update((value) => ({ ...value, deliverySaved: true }));
    this.persist();
  }

  markPaymentSaved(): void {
    this.state.update((value) => ({ ...value, paymentSaved: true }));
    this.persist();
  }

  setConfirmationId(id: string): void {
    this.state.update((value) => ({ ...value, confirmationId: id }));
    this.persist();
  }

  reset(): void {
    this.state.set({ deliverySaved: false, paymentSaved: false, confirmationId: null });
    this.persist();
  }

  private persist(): void {
    localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(this.state()));
  }

  private restore(): CheckoutState {
    try {
      const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);

      if (!raw) {
        return { deliverySaved: false, paymentSaved: false, confirmationId: null };
      }

      return JSON.parse(raw) as CheckoutState;
    } catch {
      return { deliverySaved: false, paymentSaved: false, confirmationId: null };
    }
  }
}
