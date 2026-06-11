import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../data/cart.service';
import { MoneyTotalPipe } from '../shared/pipes/money-total.pipe';

@Component({
  selector: 'app-cart-review',
  standalone: true,
  imports: [RouterLink, MoneyTotalPipe],
  templateUrl: './cart-review.component.html',
  styleUrl: './cart-review.component.scss'
})
export class CartReviewComponent {
  readonly cartService = inject(CartService);

  increaseQuantity(productId: number, currentQuantity: number): void {
    this.cartService.updateQuantity(productId, currentQuantity + 1);
  }

  decreaseQuantity(productId: number, currentQuantity: number): void {
    if (currentQuantity <= 1) {
      this.cartService.remove(productId);
      return;
    }

    this.cartService.updateQuantity(productId, currentQuantity - 1);
  }

  removeItem(productId: number): void {
    this.cartService.remove(productId);
  }
}
