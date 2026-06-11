import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CheckoutService } from './checkout.service';

export const checkoutGuard: CanActivateFn = (route) => {
  const checkoutService = inject(CheckoutService);
  const router = inject(Router);
  const step = Number(route.paramMap.get('n') ?? '1');

  if (checkoutService.canAccessStep(step)) {
    return true;
  }

  return router.createUrlTree(['/shop/cart']);
};
