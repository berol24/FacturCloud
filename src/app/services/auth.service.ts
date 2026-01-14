import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ErrorHandlerUtil } from '../utils/error-handler.util';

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
  private get apiUrl(): string {
    // Utiliser une base absolue pour éviter toute redirection vers index.html
    return `${environment.apiUrl}/auth`;
  }

  private refreshInFlight: Promise<LoginResponse | null> | null = null;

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
      const errorMessage = ErrorHandlerUtil.extractErrorMessage(error);
      throw new Error(errorMessage);
    }
  }

  saveTokens(tokens: LoginResponse) {
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
    
    // Après connexion, charger et filtrer les entreprises pour ne garder que celles affectées à l'utilisateur
    // Le JWT contient déjà les entreprises, mais on peut aussi les charger depuis l'API
    // pour s'assurer qu'on a les bonnes données
    this.loadAndFilterUserCompanies();
  }

  /**
   * Rafraîchir les tokens (access + refresh) à partir du refresh_token
   * et mettre à jour le JWT côté frontend.
   */
  async refreshTokens(): Promise<LoginResponse | null> {
    const refreshToken = this.getRefreshToken();
    const userInfo = this.getUserInfo();

    if (!refreshToken || !userInfo?.sub) {
      return null;
    }

    try {
      const body = {
        userId: userInfo.sub,
        refreshToken: refreshToken,
      };

      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${this.apiUrl}/refresh`, body)
      );

      this.saveTokens(response);
      return response;
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des tokens:', error);
      return null;
    }
  }

  /**
   * Rafraîchissement avec single-flight: si plusieurs requêtes 401 arrivent en même temps,
   * une seule requête /auth/refresh est envoyée.
   */
  async refreshTokensSingleFlight(): Promise<LoginResponse | null> {
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }

    this.refreshInFlight = this.refreshTokens().finally(() => {
      this.refreshInFlight = null;
    });

    return this.refreshInFlight;
  }

  /**
   * Charger et filtrer les entreprises de l'utilisateur après connexion
   * Ne garde que les entreprises auxquelles l'utilisateur est affilié
   */
  private loadAndFilterUserCompanies(): void {
    // Le JWT contient déjà les entreprises de l'utilisateur
    // On les utilise directement car elles sont déjà filtrées côté backend
    const userInfo = this.getUserInfo();
    if (userInfo && userInfo.clients) {
      // Stocker les entreprises dans localStorage pour utilisation future
      const companies = userInfo.clients.map((c: any) => ({
        id: c.clientId || c.id,
        nom: c.nom || `Entreprise ${c.clientId || c.id}`,
        role: c.role || 'Utilisateur'
      }));
      localStorage.setItem('userCompanies', JSON.stringify(companies));
      
      // Définir la première entreprise comme entreprise active par défaut
      if (companies.length > 0) {
        this.setCurrentClientId(companies[0].id);
      }
    }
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
    localStorage.removeItem('currentClientId');
    localStorage.removeItem('userCompanies');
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
   * Get all clients/companies for the current user
   */
  getAllClients(): any[] {
    const userInfo = this.getUserInfo();
    if (!userInfo) return [];

    if (userInfo.isSaasAdmin) return [];

    return userInfo.clients || [];
  }

  /**
   * Get the currently selected clientId from localStorage
   */
  getCurrentClientId(): number | null {
    const stored = localStorage.getItem('currentClientId');
    if (stored) {
      const clientId = parseInt(stored, 10);
      if (!isNaN(clientId)) {
        // 1️⃣ Vérifier dans les entreprises mises en cache par l'API /clients/my-companies ou /auth/profile
        const cached = localStorage.getItem('userCompanies');
        if (cached) {
          try {
            const companies = JSON.parse(cached) as any[];
            if (Array.isArray(companies) && companies.some(c => (c.id || c.clientId) === clientId)) {
              return clientId;
            }
          } catch (e) {
            console.error('Erreur lors du parsing de userCompanies dans getCurrentClientId:', e);
          }
        }

        // 2️⃣ Fallback : vérifier dans les clients du JWT
        const clients = this.getAllClients();
        if (clients.some((c: any) => (c.clientId || c.id) === clientId)) {
          return clientId;
        }
      }
    }

    // 3️⃣ Fallback final : utiliser le premier client connu
    return this.getFirstClientId();
  }

  /**
   * Set the currently selected clientId
   */
  setCurrentClientId(clientId: number | null): void {
    if (clientId) {
      // 1️⃣ Vérifier d'abord dans les entreprises mises en cache (source de vérité côté frontend)
      const cached = localStorage.getItem('userCompanies');
      let hasAccess = false;

      if (cached) {
        try {
          const companies = JSON.parse(cached) as any[];
          if (Array.isArray(companies) && companies.some(c => (c.id || c.clientId) === clientId)) {
            hasAccess = true;
          }
        } catch (e) {
          console.error('Erreur lors du parsing de userCompanies dans setCurrentClientId:', e);
        }
      }

      // 2️⃣ Si pas trouvé dans le cache, vérifier dans les clients du JWT
      if (!hasAccess) {
        const clients = this.getAllClients();
        if (clients.some((c: any) => (c.clientId || c.id) === clientId)) {
          hasAccess = true;
        }
      }

      if (hasAccess) {
        localStorage.setItem('currentClientId', clientId.toString());
      } else {
        console.warn('Tentative de sélectionner un client auquel l\'utilisateur n\'a pas accès');
      }
    } else {
      localStorage.removeItem('currentClientId');
    }
  }

  /**
   * Get clientId - uses current selection or falls back to first client
   */
  getClientId(): number | null {
    return this.getCurrentClientId() || this.getFirstClientId();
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
