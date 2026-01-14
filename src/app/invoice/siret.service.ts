import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface SiretData {
  siret: string;
  raison_sociale: string;
  adresse_ligne1: string;
  adresse_ligne2?: string;
  code_postal: string;
  ville: string;
  pays: string;
  iban?: string;
  bic?: string;
}

@Injectable({ providedIn: 'root' })
export class SiretService {
  private get apiBase(): string {
    // Base absolue de l'API
    return environment.apiUrl;
  }

  constructor(private http: HttpClient) {}

  /**
   * Recherche les informations d'une entreprise via son SIRET
   * Cherche d'abord dans la base de données locale (comptes ET clients), puis utilise l'API SIRENE si non trouvé
   * Ne retourne JAMAIS de données mockées - retourne null si rien n'est trouvé
   * ✅ CORRECTION: Utiliser le paramètre 'search' au lieu de 'siret'
   */
  searchBySiret(siret: string): Observable<SiretData | null> {
    if (!siret || siret.length !== 14) {
      return of(null);
    }

    const cleanedSiret = this.cleanSiret(siret);
    
    // ✅ CORRECTION: Utiliser 'search' pour la recherche dans les comptes
    const comptesUrl = `${this.apiBase}/comptes?search=${cleanedSiret}&limit=100`;
    
    return this.http.get<any>(comptesUrl).pipe(
      switchMap((comptesResponse: any) => {
        // ✅ CORRECTION: Gérer la réponse paginée { data: [...], total, ... }
        let comptes: any[] = [];
        if (Array.isArray(comptesResponse)) {
          comptes = comptesResponse;
        } else if (comptesResponse && comptesResponse.data && Array.isArray(comptesResponse.data)) {
          comptes = comptesResponse.data;
        } else if (comptesResponse) {
          comptes = [comptesResponse];
        }
        
        // ✅ CORRECTION: Filtrer pour trouver le compte avec le SIRET exact
        const compteExact = comptes.find(c => c.siret === cleanedSiret);
        
        // Si trouvé dans les comptes, utiliser ces données
        if (compteExact) {
          const data: SiretData = {
            siret: cleanedSiret,
            raison_sociale: compteExact.raison_sociale || compteExact.destinataire_facture || '',
            adresse_ligne1: compteExact.adresse_ligne1 || '',
            adresse_ligne2: compteExact.adresse_ligne2 || '',
            code_postal: compteExact.code_postal || '',
            ville: compteExact.ville || '',
            pays: compteExact.pays || 'France',
            iban: compteExact.iban || undefined,
            bic: compteExact.bic || undefined
          };
          console.log('[SIRET] ✅ Données trouvées dans les COMPTES (BDD):', data);
          return of(data);
        }
        
        // Si non trouvé dans les comptes, chercher dans les clients (émetteurs)
        // ✅ CORRECTION: Utiliser 'search' pour la recherche dans les clients
        return this.http.get<any>(`${this.apiBase}/clients?search=${cleanedSiret}&limit=100`).pipe(
          switchMap((clientsResponse: any) => {
            // ✅ CORRECTION: Gérer la réponse paginée
            let clientsArray: any[] = [];
            if (Array.isArray(clientsResponse)) {
              clientsArray = clientsResponse;
            } else if (clientsResponse && clientsResponse.data && Array.isArray(clientsResponse.data)) {
              clientsArray = clientsResponse.data;
            } else if (clientsResponse) {
              clientsArray = [clientsResponse];
            }
            
            // ✅ CORRECTION: Filtrer pour trouver le client avec le SIRET exact
            const clientExact = clientsArray.find(c => c.siret === cleanedSiret);
            
            if (clientExact) {
              const data: SiretData = {
                siret: cleanedSiret,
                raison_sociale: clientExact.raison_sociale || clientExact.nom || '',
                adresse_ligne1: clientExact.adresse_ligne1 || '',
                adresse_ligne2: clientExact.adresse_ligne2 || '',
                code_postal: clientExact.code_postal || '',
                ville: clientExact.ville || '',
                pays: clientExact.pays || 'France',
                iban: clientExact.iban || undefined,
                bic: clientExact.bic || undefined
              };
              console.log('[SIRET] ✅ Données trouvées dans les CLIENTS (BDD):', data);
              return of(data);
            }
            
            // Si non trouvé dans la BDD, ne pas essayer l'API externe (problème CORS)
            console.log('[SIRET] ⚠️ Aucune donnée trouvée dans la BDD');
            return of(null);
          }),
          catchError((error) => {
            console.warn('[SIRET] Erreur lors de la recherche dans les clients:', error);
            // Ne pas essayer l'API externe à cause du CORS
            return of(null);
          })
        );
      }),
      catchError((error) => {
        console.warn('[SIRET] Erreur lors de la recherche dans les comptes:', error);
        // En cas d'erreur BDD, ne pas essayer l'API externe (problème CORS)
        // Retourner null directement
        console.log('[SIRET] ⚠️ Erreur BDD, aucune donnée trouvée');
        return of(null);
      })
    );
  }

  /**
   * Recherche UNIQUEMENT dans les comptes (destinataires) via SIRET
   * ✅ CORRECTION: Utiliser le paramètre 'search' au lieu de 'siret'
   */
  searchCompteBySiret(siret: string): Observable<SiretData | null> {
    if (!siret || siret.length !== 14) {
      return of(null);
    }

    const cleanedSiret = this.cleanSiret(siret);
    // ✅ CORRECTION: Utiliser 'search' au lieu de 'siret' car le backend filtre par search
    const comptesUrl = `${this.apiBase}/comptes?search=${cleanedSiret}&limit=100`;
    
    console.log('[SIRET COMPTE] Recherche SIRET dans les comptes:', cleanedSiret);
    
    return this.http.get<any>(comptesUrl, {
      headers: { 'Cache-Control': 'no-cache' }
    }).pipe(
      map((comptesResponse: any) => {
        console.log('[SIRET COMPTE] Réponse HTTP brute:', comptesResponse, 'Type:', typeof comptesResponse, 'IsArray:', Array.isArray(comptesResponse));
        
        // ✅ CORRECTION: Gérer la réponse paginée { data: [...], total, ... }
        let comptes: any[] = [];
        if (Array.isArray(comptesResponse)) {
          comptes = comptesResponse;
        } else if (comptesResponse && comptesResponse.data && Array.isArray(comptesResponse.data)) {
          comptes = comptesResponse.data;
        } else if (comptesResponse) {
          comptes = [comptesResponse];
        }
        
        console.log('[SIRET COMPTE] Réponse normalisée:', comptes.length, 'compte(s) trouvé(s)');
        
        // ✅ CORRECTION: Filtrer pour trouver le compte avec le SIRET exact
        const compteExact = comptes.find(c => c.siret === cleanedSiret);
        
        if (compteExact) {
          console.log('[SIRET COMPTE] Compte trouvé avec SIRET exact:', compteExact);
          const data: SiretData = {
            siret: cleanedSiret,
            raison_sociale: compteExact.raison_sociale || compteExact.destinataire_facture || '',
            adresse_ligne1: compteExact.adresse_ligne1 || '',
            adresse_ligne2: compteExact.adresse_ligne2 || '',
            code_postal: compteExact.code_postal || '',
            ville: compteExact.ville || '',
            pays: compteExact.pays || 'France',
            iban: compteExact.iban || undefined,
            bic: compteExact.bic || undefined
          };
          console.log('[SIRET COMPTE] ✅ Données trouvées dans les COMPTES (BDD):', data);
          return data;
        }
        
        console.log('[SIRET COMPTE] ⚠️ Aucun compte trouvé pour SIRET:', cleanedSiret);
        return null;
      }),
      catchError((error) => {
        console.error('[SIRET COMPTE] ❌ Erreur lors de la recherche dans les comptes:', error);
        console.error('[SIRET COMPTE] Détails erreur:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url,
          error: error.error
        });
        console.log('[SIRET COMPTE] ⚠️ Erreur BDD, aucune donnée trouvée');
        return of(null);
      })
    );
  }

  /**
   * Cette méthode n'est plus utilisée - on ne retourne jamais de données mockées
   * Si le SIRET n'existe pas dans la BDD ou l'API, on retourne null
   */
  private getMockData(siret: string): SiretData | null {
    // Ne plus utiliser de données mockées
    return null;
  }

  /**
   * Valide le format d'un SIRET (14 chiffres)
   */
  isValidSiret(siret: string): boolean {
    if (!siret) return false;
    const cleaned = siret.replace(/\s/g, '');
    return /^\d{14}$/.test(cleaned);
  }

  /**
   * Nettoie et formate un SIRET (supprime les espaces)
   */
  cleanSiret(siret: string): string {
    if (!siret) return '';
    return siret.replace(/\s/g, '');
  }
}
