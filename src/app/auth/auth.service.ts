import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, from, map, switchMap, timer } from 'rxjs';
import { AuthRole, AuthSessionPayload, AuthUser, PublicAuthUser } from './auth.models';
import { MOCK_USERS } from './mock-users';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  user: PublicAuthUser;
}

const TOKEN_STORAGE_KEY = 'my-angular17-app.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly currentUserState = signal<PublicAuthUser | null>(this.restoreSession());

  readonly currentUser = this.currentUserState.asReadonly();
  readonly role = computed<AuthRole | null>(() => this.currentUserState()?.role ?? null);
  readonly isAuthenticated = computed(() => this.currentUserState() !== null);

  login(credentials: LoginCredentials): Observable<AuthSession> {
    return from(this.hashPassword(credentials.password)).pipe(
      switchMap((passwordHash) =>
        timer(600).pipe(
          map(() => {
            const matchedUser = MOCK_USERS.find(
              (user) => user.email.toLowerCase() === credentials.email.trim().toLowerCase() && user.passwordHash === passwordHash
            );

            if (!matchedUser) {
              throw new Error('Invalid credentials');
            }

            return this.commitSession(matchedUser);
          })
        )
      )
    );
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    this.currentUserState.set(null);
    void this.router.navigate(['/login'], { replaceUrl: true });
  }

  private commitSession(user: AuthUser): AuthSession {
    const publicUser: PublicAuthUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const payload: AuthSessionPayload = {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      issuedAt: Date.now()
    };

    const token = this.encodeBase64(JSON.stringify(payload));
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    this.currentUserState.set(publicUser);

    return {
      token,
      user: publicUser
    };
  }

  private restoreSession(): PublicAuthUser | null {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(this.decodeBase64(token)) as AuthSessionPayload;
      const matchedUser = MOCK_USERS.find((user) => user.id === payload.sub && user.email === payload.email && user.role === payload.role);

      if (!matchedUser) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        return null;
      }

      return {
        id: matchedUser.id,
        name: matchedUser.name,
        email: matchedUser.email,
        role: matchedUser.role
      };
    } catch {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      return null;
    }
  }

  private async hashPassword(value: string): Promise<string> {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  private encodeBase64(value: string): string {
    const bytes = new TextEncoder().encode(value);
    let binary = '';

    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }

    return btoa(binary);
  }

  private decodeBase64(value: string): string {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
}
