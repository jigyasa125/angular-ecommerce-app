import { Component, computed, inject, signal } from '@angular/core';
import { OrderService } from '../data/order.service';
import { OrderStatus } from '../data/order.models';

@Component({
  selector: 'app-shop-orders',
  standalone: true,
  templateUrl: './shop-orders.component.html',
  styleUrl: './shop-orders.component.scss'
})
export class ShopOrdersComponent {
  readonly orderService = inject(OrderService);
  readonly statusFilter = signal<'All' | OrderStatus>('All');

  readonly filteredOrders = computed(() =>
    this.orderService.list({ status: this.statusFilter(), page: 1, limit: 100, sortBy: 'date', sortDirection: 'desc' }).items
  );
}
