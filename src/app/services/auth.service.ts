import { Injectable } from '@angular/core';

interface JwtPayload {
  sub?: number | string;
  clientId?: number;
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'token';

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getClientId(): number | null {
    const payload = this.getPayload();
    if (!payload) return null;

    if (typeof payload.clientId === 'number') {
      return payload.clientId;
    }

    if (typeof payload.sub === 'number') {
      return payload.sub;
    }

    if (typeof payload.sub === 'string') {
      const parsed = Number(payload.sub);
      return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
  }

  private getPayload(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    try {
      const payload = atob(parts[1]);
      return JSON.parse(payload) as JwtPayload;
    } catch (err) {
      console.error('JWT decode error:', err);
      return null;
    }
  }
}
