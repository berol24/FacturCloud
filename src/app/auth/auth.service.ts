import { Injectable, signal } from '@angular/core';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  
  isAuthenticated = signal<boolean>(false);

  constructor() {
    // Check if user is already authenticated on service init
    this.checkAuthentication();
  }

  private checkAuthentication() {
    const token = this.getToken();
    this.isAuthenticated.set(!!token);
  }

  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Login failed' }));
        throw new Error(error.message || `HTTP ${response.status}: Login failed`);
      }

      const data: LoginResponse = await response.json();
      
      // Store tokens
      localStorage.setItem(this.TOKEN_KEY, data.access_token);
      localStorage.setItem(this.REFRESH_TOKEN_KEY, data.refresh_token);
      
      this.isAuthenticated.set(true);
      
      return data;
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    this.isAuthenticated.set(false);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Decode JWT token to get user information
   */
  getUserInfo(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      // JWT tokens have 3 parts separated by dots: header.payload.signature
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Failed to decode JWT token:', error);
      return null;
    }
  }

  /**
   * Get the first available clientId for the current user
   */
  getFirstClientId(): number | null {
    const userInfo = this.getUserInfo();
    if (!userInfo) return null;

    // If user is admin, return null (they can use any clientId)
    if (userInfo.isSaasAdmin) return null;

    // Get first clientId from user's clients
    const clients = userInfo.clients || [];
    if (clients.length > 0 && clients[0].clientId) {
      return clients[0].clientId;
    }

    return null;
  }

  /**
   * Check if user has access to a specific clientId
   */
  hasAccessToClient(clientId: number): boolean {
    const userInfo = this.getUserInfo();
    if (!userInfo) return false;

    // Admin has access to all clients
    if (userInfo.isSaasAdmin) return true;

    // Check if clientId is in user's clients
    const clients = userInfo.clients || [];
    return clients.some((c: any) => c.clientId === clientId);
  }
}

