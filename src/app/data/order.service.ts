import { Injectable, computed, signal } from '@angular/core';
import { MOCK_ORDERS } from './mock-orders';
import { Order, OrderQuery, OrderStatus } from './order.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly ordersState = signal<Order[]>(MOCK_ORDERS);

  readonly orders = this.ordersState.asReadonly();
  readonly pendingCount = computed(() => this.ordersState().filter((order) => order.status === 'Pending').length);

  list(query: Partial<OrderQuery> = {}): { items: Order[]; total: number } {
    const filtered = this.filterOrders(this.ordersState(), query);
    const sorted = this.sortOrders(filtered, query.sortBy ?? 'date', query.sortDirection ?? 'desc');
    const page = query.page ?? 1;
    const limit = query.limit ?? 8;
    const startIndex = (page - 1) * limit;

    return {
      items: sorted.slice(startIndex, startIndex + limit),
      total: sorted.length
    };
  }

  getById(id: string): Order | undefined {
    return this.ordersState().find((order) => order.id === id);
  }

  updateStatus(id: string, status: OrderStatus): void {
    this.ordersState.update((orders) =>
      orders.map((order) => (order.id === id ? { ...order, status } : order))
    );
  }

  upsert(order: Order): void {
    this.ordersState.update((orders) => {
      const exists = orders.some((item) => item.id === order.id);

      if (!exists) {
        return [order, ...orders];
      }

      return orders.map((item) => (item.id === order.id ? order : item));
    });
  }

  private filterOrders(orders: Order[], query: Partial<OrderQuery>): Order[] {
    return orders.filter((order) => {
      if (query.status && query.status !== 'All' && order.status !== query.status) {
        return false;
      }

      if (query.from && order.date < query.from) {
        return false;
      }

      if (query.to && order.date > query.to) {
        return false;
      }

      return true;
    });
  }

  private sortOrders(
    orders: Order[],
    sortBy: NonNullable<OrderQuery['sortBy']>,
    sortDirection: NonNullable<OrderQuery['sortDirection']>
  ): Order[] {
    const direction = sortDirection === 'desc' ? -1 : 1;

    return [...orders].sort((left, right) => {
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
