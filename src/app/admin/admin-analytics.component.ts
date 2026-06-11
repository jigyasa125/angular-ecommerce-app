import { Component, inject } from '@angular/core';
import { ProductService } from '../data/product.service';
import { OrderService } from '../data/order.service';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  template: `
    <section class="placeholder-page">
      <h2>Analytics</h2>
      <p>This section will summarize the shared catalogue and order streams.</p>
      <p>Products: {{ productService.products().length }} | Pending orders: {{ orderService.pendingCount() }}</p>
    </section>
  `
})
export class AdminAnalyticsComponent {
  readonly productService = inject(ProductService);
  readonly orderService = inject(OrderService);
}
