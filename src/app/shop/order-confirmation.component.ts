import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../data/order.service';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="placeholder-page">
      <p class="eyebrow">Order confirmed</p>
      <h2>Thank you for your order</h2>
      <p>Confirmation ID: {{ confirmationId() }}</p>
      <a routerLink="/shop">Continue shopping</a>
    </section>
  `
})
export class OrderConfirmationComponent {
  private readonly route = inject(ActivatedRoute);
  readonly orderService = inject(OrderService);
  readonly confirmationId = computed(() => this.route.snapshot.paramMap.get('id') ?? 'pending');
}
