import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../data/order.service';
import { Order, OrderStatus } from '../data/order.models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminOrdersComponent {
  readonly orderService = inject(OrderService);
  readonly statusFilter = signal<'All' | OrderStatus>('All');
  readonly selectedOrderId = signal<string | null>(null);
  readonly fromDate = signal('');
  readonly toDate = signal('');

  readonly filteredOrders = computed(() =>
    this.orderService.list({
      status: this.statusFilter(),
      from: this.fromDate() || undefined,
      to: this.toDate() || undefined,
      page: 1,
      limit: 100,
      sortBy: 'date',
      sortDirection: 'desc'
    }).items
  );

  readonly selectedOrder = computed(() => {
    const selectedId = this.selectedOrderId();
    return selectedId ? this.orderService.getById(selectedId) ?? null : null;
  });

  selectOrder(order: Order): void {
    this.selectedOrderId.set(order.id);
  }

  updateStatus(order: Order, status: OrderStatus): void {
    this.orderService.updateStatus(order.id, status);
  }
}
