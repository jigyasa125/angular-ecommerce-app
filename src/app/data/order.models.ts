export type OrderStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export interface OrderItem {
  productId: number;
  title: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  date: string;
}

export interface OrderQuery {
  page: number;
  limit: number;
  status?: OrderStatus | 'All';
  from?: string;
  to?: string;
  sortBy?: 'id' | 'customerName' | 'total' | 'status' | 'date';
  sortDirection?: 'asc' | 'desc';
}
