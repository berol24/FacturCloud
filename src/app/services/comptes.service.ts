import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Compte, CompteFilters, ComptesResponse } from '../models/compte.models';

interface CompteFromAPI {
  id: number;
  raison_sociale: string;
  siret: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  actif: boolean;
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
  private apiUrl = 'http://localhost:3000/comptes';

  constructor(private http: HttpClient) {}

  private transformCompte(apiCompte: CompteFromAPI): Compte {
    return {
      id: apiCompte.id,
      raisonSociale: apiCompte.raison_sociale,
      numeroSiret: apiCompte.siret,
      adresse: apiCompte.adresse,
      codePostal: apiCompte.code_postal,
      ville: apiCompte.ville,
      pays: apiCompte.pays,
      telephone: apiCompte.telephone,
      email: apiCompte.email,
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

    return this.http.get<ComptesResponseFromAPI>(this.apiUrl, { params }).pipe(
      map(response => ({
        data: response.data.map(c => this.transformCompte(c)),
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.totalPages,
      }))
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
}
