import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { DynamicFormRendererComponent } from '../shared/dynamic-form/dynamic-form-renderer.component';
import { DynamicFieldConfig } from '../shared/dynamic-form/dynamic-form.models';
import { CartService } from '../data/cart.service';
import { MoneyTotalPipe } from '../shared/pipes/money-total.pipe';
import { CardInputComponent } from './card-input.component';
import { CheckoutService } from './checkout.service';
import { CHECKOUT_FORM_CONFIG } from './checkout-form.config';
import { OrderService } from '../data/order.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';
import { Order } from '../data/order.models';

@Component({
  selector: 'app-checkout-step',
  standalone: true,
  imports: [ReactiveFormsModule, DynamicFormRendererComponent, CardInputComponent, MoneyTotalPipe, RouterLink],
  templateUrl: './checkout-step.component.html',
  styleUrl: './checkout-step.component.scss'
})
export class CheckoutStepComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly cartService = inject(CartService);
  private readonly checkoutService = inject(CheckoutService);
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  readonly step = signal(1);
  readonly config = signal(CHECKOUT_FORM_CONFIG);
  readonly submissionState = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');
  readonly deliveryForm = this.fb.group({});
  readonly paymentForm = this.fb.group({
    cardNumber: ['', [Validators.required, this.luhnValidator]],
    cvv: ['', [Validators.required, Validators.minLength(3)]],
    sameAsDelivery: [true]
  });

  ngOnInit(): void {
    this.step.set(Number(this.route.snapshot.paramMap.get('n') ?? '1'));

    if (this.step() === 2) {
      void this.loadConfig();
    }
  }

  private async loadConfig(): Promise<void> {
    try {
      const response = await fetch('/assets/checkout-form.json');
      const config = (await response.json()) as Array<{ key: string; label: string; type: string; options?: Array<{ label: string; value: string }>; visibleWhen?: string }>;

      this.config.set(
        config.map((field) => ({
          ...field,
          type: field.type as DynamicFieldConfig['type'],
          validators:
            field.key === 'email'
              ? [Validators.required, Validators.email]
              : field.key === 'fullName' || field.key === 'phone' || field.key === 'address1' || field.key === 'city' || field.key === 'country'
                ? [Validators.required]
                : undefined
        })) as DynamicFieldConfig[]
      );
    } catch {
      this.config.set(CHECKOUT_FORM_CONFIG);
    }
  }

  continueToStep(step: number): void {
    void this.router.navigate(['/shop/checkout/step', step]);
  }

  submitDelivery(): void {
    if (this.deliveryForm.invalid) {
      this.deliveryForm.markAllAsTouched();
      return;
    }

    this.checkoutService.markDeliverySaved();
    this.continueToStep(3);
  }

  submitPayment(): void {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.submissionState.set('submitting');
    this.checkoutService.markPaymentSaved();

    timer(600)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const orderId = `ORD-${Math.floor(Date.now() / 1000)}`;
        const order: Order = {
          id: orderId,
          customerName: 'Checkout Customer',
          items: this.cartService.items().map((item) => ({
            productId: item.productId,
            title: item.title,
            quantity: item.quantity,
            unitPrice: item.price
          })),
          total: this.cartService.subtotal(),
          status: 'Confirmed',
          date: new Date().toISOString().slice(0, 10)
        };

        this.orderService.upsert(order);
        this.checkoutService.setConfirmationId(orderId);
        this.cartService.clear();
        this.submissionState.set('success');
        void this.router.navigate(['/shop/order-confirmation', orderId]);
      });
  }

  private luhnValidator(control: FormControl<string>): Record<string, true> | null {
    const digits = control.value.replace(/\s+/g, '');

    if (!digits || !/^\d{12,19}$/.test(digits)) {
      return { cardInvalid: true };
    }

    let sum = 0;
    let shouldDouble = false;

    for (let index = digits.length - 1; index >= 0; index -= 1) {
      let digit = Number(digits[index]);

      if (shouldDouble) {
        digit *= 2;

        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0 ? null : { cardInvalid: true };
  }
}
