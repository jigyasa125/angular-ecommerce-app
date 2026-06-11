import { Order } from './order.models';

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    customerName: 'Nora Patel',
    items: [
      { productId: 1, title: 'Aurora Headphones', quantity: 1, unitPrice: 149 },
      { productId: 7, title: 'Drift Water Bottle', quantity: 2, unitPrice: 28 }
    ],
    total: 205,
    status: 'Confirmed',
    date: '2026-06-02'
  },
  {
    id: 'ORD-1002',
    customerName: 'Ethan Cole',
    items: [
      { productId: 5, title: 'Vertex Keyboard', quantity: 1, unitPrice: 129 }
    ],
    total: 129,
    status: 'Pending',
    date: '2026-06-04'
  },
  {
    id: 'ORD-1003',
    customerName: 'Sophia Chen',
    items: [
      { productId: 3, title: 'Halo Smart Watch', quantity: 1, unitPrice: 199 },
      { productId: 6, title: 'Cinder Sneakers', quantity: 1, unitPrice: 115 }
    ],
    total: 314,
    status: 'Cancelled',
    date: '2026-06-05'
  }
];
