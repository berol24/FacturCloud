import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface CreateSubUserDto {
  prenom: string;
  nom: string;
  email: string;
  password: string;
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
  private apiUrl = 'http://localhost:3000/clients';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Obtenir les headers avec le token JWT
   */
  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  /**
   * Créer un nouvel utilisateur
   */
  createUser(userData: CreateSubUserDto): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/users`,
      userData,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Lister tous les utilisateurs de l'organisation
   */
  getUsers(): Observable<SubUser[]> {
    return this.http.get<SubUser[]>(
      `${this.apiUrl}/users`,
      { headers: this.getHeaders() }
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
}