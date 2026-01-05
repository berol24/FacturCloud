import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

export interface LoginDto {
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
  private apiUrl = '/auth'; // Utiliser le proxy

  constructor(private http: HttpClient) {}

  // Méthode Observable (pour compatibilité)
  loginObservable(credentials: LoginDto): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials);
  }

  // Méthode async/await (pour login.component.ts)
  async login(credentials: LoginDto): Promise<LoginResponse> {
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials)
      );
      this.saveTokens(response);
      return response;
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error?.error?.message || error?.message || 'Erreur lors de la connexion';
      throw new Error(errorMessage);
    }
  }

  saveTokens(tokens: LoginResponse) {
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  getToken(): string | null {
    return this.getAccessToken();
  }

  getClientId(): number | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      // Décoder le token JWT (format: header.payload.signature)
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('🔍 Token payload:', payload);
      // Le clientId peut être dans différentes propriétés selon votre backend
      const clientId = payload.clientId || payload.clients?.[0]?.clientId || payload.client_id || payload.sub || null;
      console.log('🔍 ClientId extracted:', clientId);
      return clientId;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      // Vérifier si le token est expiré
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp;
      if (exp) {
        const now = Math.floor(Date.now() / 1000);
        return exp > now;
      }
      // Si pas d'expiration, on considère qu'il est valide
      return true;
    } catch (error) {
      console.error('Error checking token validity:', error);
      return false;
    }
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  /**
   * Decode JWT token to get user information
   */
  getUserInfo(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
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

    if (userInfo.isSaasAdmin) return null;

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

    if (userInfo.isSaasAdmin) return true;

    const clients = userInfo.clients || [];
    return clients.some((c: any) => c.clientId === clientId);
  }

  /**
   * Check if the current user is an Admin (has Admin role in any client)
   */
  isAdmin(): boolean {
    const userInfo = this.getUserInfo();
    if (!userInfo) return false;

    if (userInfo.isSaasAdmin) return true;

    const clients = userInfo.clients || [];
    // Vérifier si l'utilisateur a le rôle Admin dans au moins un client
    return clients.some((c: any) => c.role === 'Admin');
  }
}
