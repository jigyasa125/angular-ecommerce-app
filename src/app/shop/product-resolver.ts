import { ResolveFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Product } from '../data/product.models';
import { ProductService } from '../data/product.service';

export const productResolver: ResolveFn<Product | null> = (route) => {
  const productService = inject(ProductService);
  const router = inject(Router);
  const productId = Number(route.paramMap.get('id'));
  const product = productService.getById(productId) ?? null;

  if (!product) {
    void router.navigate(['/shop/products']);
  }

  return product;
};
