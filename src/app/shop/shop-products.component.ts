import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { ProductCardComponent } from './product-card.component';
import { Product } from '../data/product.models';
import { ProductService } from '../data/product.service';
import { CartService } from '../data/cart.service';

@Component({
  selector: 'app-shop-products',
  standalone: true,
  imports: [ReactiveFormsModule, ProductCardComponent],
  templateUrl: './shop-products.component.html',
  styleUrl: './shop-products.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShopProductsComponent {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private loadingTimer: number | undefined;

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly search = signal('');
  readonly selectedCategories = signal<string[]>([]);
  readonly minPrice = signal(0);
  readonly maxPrice = signal(250);
  readonly inStockOnly = signal(false);
  readonly page = signal(1);
  readonly pageSize = 6;
  readonly filterControl = new FormControl('', { nonNullable: true });

  readonly categories = this.productService.categories;

  readonly result = computed(() =>
    this.productService.list({
      page: this.page(),
      limit: this.pageSize,
      search: this.search(),
      categories: this.selectedCategories(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice(),
      inStockOnly: this.inStockOnly()
    })
  );

  constructor() {
    this.filterControl.valueChanges
      .pipe(startWith(this.filterControl.value), debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.search.set(value);
        this.page.set(1);
        this.reload();
      });

    window.setTimeout(() => {
      this.loading.set(false);
    }, 400);
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(null);

    if (this.loadingTimer) {
      window.clearTimeout(this.loadingTimer);
    }

    this.loadingTimer = window.setTimeout(() => this.loading.set(false), 250);
  }

  toggleCategory(category: string): void {
    this.selectedCategories.update((values) =>
      values.includes(category) ? values.filter((value) => value !== category) : [...values, category]
    );
    this.page.set(1);
    this.reload();
  }

  addToCart(product: Product): void {
    this.cartService.add({
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
      stock: product.stock,
      image: product.image
    });

    void this.router.navigate(['/shop/cart']);
  }

  goToProduct(productId: number): void {
    void this.router.navigate(['/shop/products', productId]);
  }
}
