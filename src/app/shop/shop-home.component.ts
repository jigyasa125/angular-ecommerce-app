import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ProductService } from '../data/product.service';

@Component({
  selector: 'app-shop-home',
  standalone: true,
  template: `
    <section class="placeholder-page">
      <p class="eyebrow">Storefront</p>
      <h2>Welcome to the shop</h2>
      <p>The product catalogue and checkout flow reuse the shared product and order stores.</p>
      <p>Visible products today: {{ productService.products().length }}</p>
    </section>
  `
})
export class ShopHomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly productService = inject(ProductService);

  ngOnInit(): void {
    if (typeof PerformanceObserver === 'undefined') {
      return;
    }

    const observer = new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries()) {
        if (entry.entryType === 'largest-contentful-paint' || entry.entryType === 'layout-shift') {
          console.log(`[shop metrics] ${entry.entryType}`, entry);
        }
      }
    });

    observer.observe({ type: 'largest-contentful-paint', buffered: true } as PerformanceObserverInit);
    observer.observe({ type: 'layout-shift', buffered: true } as PerformanceObserverInit);

    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
