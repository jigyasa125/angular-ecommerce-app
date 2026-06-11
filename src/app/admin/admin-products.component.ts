import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { Product } from '../data/product.models';
import { ProductService } from '../data/product.service';

type SortField = 'title' | 'category' | 'price' | 'stock';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminProductsComponent {
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = this.productService.categories;
  readonly toast = signal<string | null>(null);
  readonly loading = signal(false);
  readonly pageSize = 5;
  readonly currentPage = signal(1);
  readonly sortField = signal<SortField>('title');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly categoryFilter = signal<string>('');
  readonly productsQuery = signal({ search: '', category: '', sortBy: 'title' as SortField, sortDirection: 'asc' as const });
  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly visibleProducts = computed(() => {
    const query = this.productsQuery();
    return this.productService.list({
      search: query.search,
      category: query.category,
      page: this.currentPage(),
      limit: this.pageSize,
      sortBy: this.sortField(),
      sortDirection: this.sortDirection()
    });
  });

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        startWith(this.searchControl.value),
        debounceTime(250),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((search) => {
        this.currentPage.set(1);
        this.productsQuery.update((query) => ({ ...query, search }));
      });
  }

  applyCategory(category: string): void {
    this.categoryFilter.set(category);
    this.currentPage.set(1);
    this.productsQuery.update((query) => ({ ...query, category }));
  }

  toggleSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
      return;
    }

    this.sortField.set(field);
    this.sortDirection.set('asc');
  }

  nextPage(): void {
    const totalPages = this.totalPages();

    if (this.currentPage() < totalPages) {
      this.currentPage.update((page) => page + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
    }
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.productService.list({
      search: this.productsQuery().search,
      category: this.productsQuery().category,
      sortBy: this.sortField(),
      sortDirection: this.sortDirection(),
      page: 1,
      limit: 999
    }).total / this.pageSize));
  }

  deleteProduct(product: Product): void {
    this.loading.set(true);
    this.toast.set(`Deleted ${product.title} optimistically.`);
    this.productService.delete(product.id);

    window.setTimeout(() => {
      this.loading.set(false);
      this.toast.set(`Delete for ${product.title} synced to the mock endpoint.`);
    }, 300);
  }

  trackByProductId(_index: number, product: Product): number {
    return product.id;
  }

  sortLabel(field: SortField): string {
    if (this.sortField() !== field) {
      return '';
    }

    return this.sortDirection() === 'asc' ? ' ▲' : ' ▼';
  }
}
