import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProductService } from '../data/product.service';
import { OrderService } from '../data/order.service';

@Component({
  selector: 'app-shop-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './shop-shell.component.html',
  styleUrl: './shop-shell.component.scss'
})
export class ShopShellComponent {
  readonly productService = inject(ProductService);
  readonly orderService = inject(OrderService);
}
