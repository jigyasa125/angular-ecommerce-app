import { AuthUser } from './auth.models';

export const MOCK_USERS: AuthUser[] = [
  {
    id: 'admin-1',
    name: 'Ava Admin',
    email: 'ava.admin@example.com',
    role: 'admin',
    passwordHash: 'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7'
  },
  {
    id: 'admin-2',
    name: 'Noah Admin',
    email: 'noah.admin@example.com',
    role: 'admin',
    passwordHash: '7f484e682c9cf4c42e9cba611bcf04c18d1372bb920756c657c8c0233a2693ae'
  },
  {
    id: 'user-1',
    name: 'Mia User',
    email: 'mia.user@example.com',
    role: 'user',
    passwordHash: '3e7c19576488862816f13b512cacf3e4ba97dd97243ea0bd6a2ad1642d86ba72'
  },
  {
    id: 'user-2',
    name: 'Leo User',
    email: 'leo.user@example.com',
    role: 'user',
    passwordHash: '78fb4e230cccb38cb3fe4951804ad8ac232a1c71a73d42928522494860ba65af'
  }
];
