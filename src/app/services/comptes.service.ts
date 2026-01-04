import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, timeout, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Compte, CompteFilters, ComptesResponse } from '../models/compte.models';
import { AuthService } from './auth.service';

interface ClientFromAPI {
  id: number;
  nom: string;
  email: string;
  editeur_facture: boolean;
  created_at: string;
  updated_at: string;
}

interface CompteFromAPI {
  id: number;
  client: ClientFromAPI;
  destinataire_facture: string;
  siret: string;
  raison_sociale: string;
  adresse_ligne1: string;
  adresse_ligne2: string | null;
  code_postal: string;
  ville: string;
  pays: string;
  telephone?: string;
  actif: boolean;
  commentaire: string | null;
  created_at: string;
  updated_at: string;
}

interface ComptesResponseFromAPI {
  data: CompteFromAPI[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class ComptesService {
  // Utiliser le proxy au lieu de l'URL complète pour éviter les problèmes CORS
  private apiUrl = '/comptes';
  private authService = inject(AuthService);

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
    return headers;
  }

  private transformCompte(apiCompte: CompteFromAPI): Compte {
    return {
      id: apiCompte.id,
      raisonSociale: apiCompte.raison_sociale || apiCompte.destinataire_facture,
      numeroSiret: apiCompte.siret,
      adresse: apiCompte.adresse_ligne1 + (apiCompte.adresse_ligne2 ? ', ' + apiCompte.adresse_ligne2 : ''),
      codePostal: apiCompte.code_postal,
      ville: apiCompte.ville,
      pays: apiCompte.pays,
      telephone: apiCompte.telephone || 'N/A',
      email: apiCompte.client.email,
      actif: apiCompte.actif,
      dateCreation: new Date(apiCompte.created_at),
      dateModification: new Date(apiCompte.updated_at),
    };
  }

  getComptes(filters?: CompteFilters): Observable<ComptesResponse> {
    let params = new HttpParams();

    if (filters) {
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.limit) params = params.set('limit', filters.limit.toString());
      if (filters.search) params = params.set('search', filters.search);
      if (filters.ville) params = params.set('ville', filters.ville);
      if (filters.actif !== undefined) params = params.set('actif', filters.actif.toString());
    }

    console.log('[ComptesService] Appel API:', this.apiUrl, 'avec params:', params.toString());
    
    return this.http.get<any>(this.apiUrl, { 
      params,
      headers: this.getHeaders()
    }).pipe(
      timeout(10000), // Timeout de 10 secondes
      map(response => {
        console.log('[ComptesService] Raw API response:', response);

        // Si la réponse est directement un tableau
        const data = Array.isArray(response) ? response : (response.data || []);

        const transformed = {
          data: data.map((c: any) => this.transformCompte(c)),
          total: response.total || data.length,
          page: response.page || 1,
          limit: response.limit || 10,
          totalPages: response.totalPages || Math.ceil((response.total || data.length) / (response.limit || 10)),
        };
        console.log('[ComptesService] Transformed response:', transformed);
        return transformed;
      }),
      catchError(error => {
        console.error('[ComptesService] Erreur lors de la récupération des comptes:', error);
        return throwError(() => error);
      })
    );
  }

  getCompteById(id: number): Observable<Compte> {
    return this.http.get<Compte>(`${this.apiUrl}/${id}`);
  }

  createCompte(compte: Partial<Compte>): Observable<Compte> {
    return this.http.post<Compte>(this.apiUrl, compte);
  }

  updateCompte(id: number, compte: Partial<Compte>): Observable<Compte> {
    return this.http.put<Compte>(`${this.apiUrl}/${id}`, compte);
  }

  deleteCompte(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  toggleActif(id: number): Observable<Compte> {
    return this.http.patch<Compte>(`${this.apiUrl}/${id}/toggle-actif`, {});
  }

  getContacts(compteId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${compteId}/contacts`, {
      headers: this.getHeaders()
    });
  }

  addContact(compteId: number, contact: { nom: string; email: string; telephone: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${compteId}/contacts`, contact, {
      headers: this.getHeaders()
    });
  }

  updateContact(compteId: number, contactId: number, contact: { nom?: string; email?: string; telephone?: string }): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${compteId}/contacts/${contactId}`, contact, {
      headers: this.getHeaders()
    });
  }

  deleteContact(compteId: number, contactId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${compteId}/contacts/${contactId}`, {
      headers: this.getHeaders()
    });
  }

  getFactures(compteId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${compteId}/factures`, {
      headers: this.getHeaders()
    });
  }
}
