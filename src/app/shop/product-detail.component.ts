import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product } from '../data/product.models';
import { CartService } from '../data/cart.service';
import { ProductService } from '../data/product.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  readonly product = signal<Product | null>(this.route.snapshot.data['product'] ?? null);
  readonly quantity = signal(1);
  readonly relatedProducts = computed(() => {
    const current = this.product();
    return current ? this.productService.products().filter((item) => item.category === current.category && item.id !== current.id).slice(0, 4) : [];
  });

  increase(): void {
    const current = this.product();

    if (current) {
      this.quantity.update((value) => Math.min(value + 1, current.stock));
    }
  }

  decrease(): void {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  addToCart(): void {
    const current = this.product();

    if (!current || current.stock <= 0) {
      return;
    }

    this.cartService.add({
      productId: current.id,
      title: current.title,
      price: current.price,
      quantity: this.quantity(),
      stock: current.stock,
      image: current.image
    }, this.quantity());

    void this.router.navigate(['/shop/cart']);
  }
}
