export type AuthRole = 'admin' | 'user';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  passwordHash: string;
}

export interface PublicAuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
}

export interface AuthSessionPayload {
  sub: string;
  name: string;
  email: string;
  role: AuthRole;
  issuedAt: number;
}
