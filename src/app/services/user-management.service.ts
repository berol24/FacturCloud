import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timeout, catchError, TimeoutError, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface CreateSubUserDto {
  prenom: string;
  nom: string;
  email: string;
  password: string;
  clientIds?: number[];
}

export interface SubUser {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: string;
  actif: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserManagementService {
  private get apiUrl(): string {
    // Toujours utiliser l'URL absolue de l'API pour éviter les appels relatifs
    // qui peuvent être redirigés vers l'index.html en production.
    return `${environment.apiUrl}/clients`;
  }

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Obtenir les headers avec le token JWT
   */
  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();
    if (!token) {
      console.error('❌ Aucun token JWT trouvé dans le localStorage');
      // Retourner les headers sans token, le backend retournera 401
      return new HttpHeaders({
        'Content-Type': 'application/json',
      });
    }
    console.log('✅ Token JWT trouvé');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  /**
   * Créer un nouvel utilisateur
   */
  createUser(userData: CreateSubUserDto): Observable<any> {
    console.log('🔄 [SERVICE] Appel POST /clients/users');
    return this.http.post(
      `${this.apiUrl}/users`,
      userData,
      { headers: this.getHeaders() }
    ).pipe(
      timeout(10000), // Timeout de 10 secondes
      catchError((error: HttpErrorResponse | TimeoutError | Error) => {
        console.error('❌ [SERVICE] Erreur lors de la création de l\'utilisateur:', error);
        if (error instanceof TimeoutError || error.name === 'TimeoutError') {
          return throwError(() => new Error('La requête a pris trop de temps. Veuillez réessayer.'));
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Lister tous les utilisateurs de l'organisation
   */
  getUsers(): Observable<SubUser[]> {
    console.log('🔄 [SERVICE] Appel GET /clients/users');
    return this.http.get<SubUser[]>(
      `${this.apiUrl}/users`,
      { headers: this.getHeaders() }
    ).pipe(
      tap((response) => {
        console.log('📦 [SERVICE] Réponse brute reçue:', response);
        console.log('📦 [SERVICE] Type:', typeof response);
        console.log('📦 [SERVICE] Est un tableau?', Array.isArray(response));
        console.log('📦 [SERVICE] Longueur:', response?.length);
      }),
      timeout(10000), // Timeout de 10 secondes
      catchError((error: HttpErrorResponse | TimeoutError | Error) => {
        console.error('❌ [SERVICE] Erreur lors de la récupération des utilisateurs:', error);
        if (error instanceof TimeoutError || error.name === 'TimeoutError') {
          return throwError(() => new Error('La requête a pris trop de temps. Veuillez réessayer.'));
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Supprimer un utilisateur
   */
  deleteUser(userId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/users/${userId}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Ajouter un utilisateur existant à une entreprise
   */
  addUserToCompany(clientId: number, userId: number, role: 'Admin' | 'Utilisateur' = 'Utilisateur'): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${clientId}/users/${userId}`,
      { role },
      { headers: this.getHeaders() }
    );
  }

  /**
   * Retirer un utilisateur d'une entreprise
   */
  removeUserFromCompany(clientId: number, userId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${clientId}/users/${userId}`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Récupérer toutes les entreprises de l'utilisateur connecté
   */
  getMyCompanies(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/my-companies`,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Mettre à jour un utilisateur
   */
  updateUser(userId: number, userData: { prenom?: string; nom?: string; email?: string }): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/users/${userId}`,
      userData,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Récupérer les entreprises d'un utilisateur
   */
  getUserCompanies(userId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/users/${userId}/companies`,
      { headers: this.getHeaders() }
    );
  }
}