import { Routes } from '@angular/router';
import { productResolver } from './product-resolver';
import { CartReviewComponent } from './cart-review.component';
import { ProductDetailComponent } from './product-detail.component';
import { ShopHomeComponent } from './shop-home.component';
import { CheckoutStepComponent } from './checkout-step.component';
import { ShopOrdersComponent } from './shop-orders.component';
import { ShopProductsComponent } from './shop-products.component';
import { ShopShellComponent } from './shop-shell.component';
import { checkoutGuard } from './checkout.guard';
import { OrderConfirmationComponent } from './order-confirmation.component';

export const SHOP_ROUTES: Routes = [
  {
    path: '',
    component: ShopShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: ShopHomeComponent
      },
      {
        path: 'products',
        component: ShopProductsComponent
      },
      {
        path: 'products/:id',
        component: ProductDetailComponent,
        resolve: {
          product: productResolver
        }
      },
      {
        path: 'cart',
        component: CartReviewComponent
      },
      {
        path: 'checkout/step/:n',
        component: CheckoutStepComponent,
        canActivate: [checkoutGuard]
      },
      {
        path: 'order-confirmation/:id',
        component: OrderConfirmationComponent
      },
      {
        path: 'orders',
        component: ShopOrdersComponent
      }
    ]
  }
];
