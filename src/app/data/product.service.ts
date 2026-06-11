import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MOCK_PRODUCTS } from './mock-products';
import { Product, ProductQuery } from './product.models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly productsState = signal<Product[]>(MOCK_PRODUCTS);

  readonly products = this.productsState.asReadonly();
  readonly categories = computed(() => Array.from(new Set(this.productsState().map((product) => product.category))).sort());

  constructor() {
    interval(5000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const products = this.productsState();
        const visibleProduct = products[Math.floor(Math.random() * products.length)];

        if (!visibleProduct) {
          return;
        }

        const delta = Math.random() > 0.5 ? 1 : -1;
        this.updateStock(visibleProduct.id, visibleProduct.stock + delta);
      });
  }

  list(query: Partial<ProductQuery> = {}): { items: Product[]; total: number } {
    const filtered = this.filterProducts(this.productsState(), query);
    const sorted = this.sortProducts(filtered, query.sortBy ?? 'title', query.sortDirection ?? 'asc');
    const page = query.page ?? 1;
    const limit = query.limit ?? 8;
    const startIndex = (page - 1) * limit;

    return {
      items: sorted.slice(startIndex, startIndex + limit),
      total: sorted.length
    };
  }

  getById(id: number): Product | undefined {
    return this.productsState().find((product) => product.id === id);
  }

  updateStock(id: number, stock: number): void {
    this.productsState.update((products) =>
      products.map((product) => (product.id === id ? { ...product, stock: Math.max(0, stock) } : product))
    );
  }

  delete(id: number): void {
    this.productsState.update((products) => products.filter((product) => product.id !== id));
  }

  upsert(product: Product): void {
    this.productsState.update((products) => {
      const exists = products.some((item) => item.id === product.id);

      if (!exists) {
        return [product, ...products];
      }

      return products.map((item) => (item.id === product.id ? product : item));
    });
  }

  private filterProducts(products: Product[], query: Partial<ProductQuery>): Product[] {
    const search = query.search?.trim().toLowerCase();
    const categories = query.categories?.length ? query.categories : query.category ? [query.category] : [];

    return products.filter((product) => {
      if (search && !`${product.title} ${product.category} ${product.description}`.toLowerCase().includes(search)) {
        return false;
      }

      if (categories.length && !categories.includes(product.category)) {
        return false;
      }

      if (typeof query.minPrice === 'number' && product.price < query.minPrice) {
        return false;
      }

      if (typeof query.maxPrice === 'number' && product.price > query.maxPrice) {
        return false;
      }

      if (query.inStockOnly && product.stock <= 0) {
        return false;
      }

      return true;
    });
  }

  private sortProducts(
    products: Product[],
    sortBy: NonNullable<ProductQuery['sortBy']>,
    sortDirection: NonNullable<ProductQuery['sortDirection']>
  ): Product[] {
    const direction = sortDirection === 'desc' ? -1 : 1;

    return [...products].sort((left, right) => {
      const leftValue = left[sortBy];
      const rightValue = right[sortBy];

      if (leftValue < rightValue) {
        return -1 * direction;
      }

      if (leftValue > rightValue) {
        return 1 * direction;
      }

      return 0;
    });
  }
}
