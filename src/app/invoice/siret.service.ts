import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

export interface SiretData {
  siret: string;
  raison_sociale: string;
  adresse_ligne1: string;
  adresse_ligne2?: string;
  code_postal: string;
  ville: string;
  pays: string;
}

@Injectable({ providedIn: 'root' })
export class SiretService {
  constructor(private http: HttpClient) {}

  /**
   * Recherche les informations d'une entreprise via son SIRET
   * Cherche d'abord dans la base de données locale (comptes ET clients), puis utilise l'API SIRENE si non trouvé
   * Ne retourne JAMAIS de données mockées - retourne null si rien n'est trouvé
   */
  searchBySiret(siret: string): Observable<SiretData | null> {
    if (!siret || siret.length !== 14) {
      return of(null);
    }

    const cleanedSiret = this.cleanSiret(siret);
    
    // D'abord chercher dans les comptes (destinataires)
    const comptesUrl = `/comptes?siret=${cleanedSiret}`;
    
    return this.http.get<any>(comptesUrl).pipe(
      switchMap((comptesResponse: any) => {
        // Normaliser la réponse en tableau
        const comptes = Array.isArray(comptesResponse) ? comptesResponse : (comptesResponse ? [comptesResponse] : []);
        
        // Si trouvé dans les comptes, utiliser ces données
        if (comptes && comptes.length > 0) {
          const compte = comptes[0];
          const data: SiretData = {
            siret: cleanedSiret,
            raison_sociale: compte.raison_sociale || compte.destinataire_facture || '',
            adresse_ligne1: compte.adresse_ligne1 || '',
            adresse_ligne2: compte.adresse_ligne2 || '',
            code_postal: compte.code_postal || '',
            ville: compte.ville || '',
            pays: compte.pays || 'France'
          };
          console.log('[SIRET] ✅ Données trouvées dans les COMPTES (BDD):', data);
          return of(data);
        }
        
        // Si non trouvé dans les comptes, chercher dans les clients (émetteurs)
        return this.http.get<any>(`/clients?siret=${cleanedSiret}`).pipe(
          switchMap((clientsResponse: any) => {
            // Normaliser la réponse en tableau
            const clientsArray = Array.isArray(clientsResponse) ? clientsResponse : (clientsResponse ? [clientsResponse] : []);
            
            if (clientsArray.length > 0) {
              const client = clientsArray[0];
              const data: SiretData = {
                siret: cleanedSiret,
                raison_sociale: client.raison_sociale || client.nom || '',
                adresse_ligne1: client.adresse_ligne1 || '',
                adresse_ligne2: client.adresse_ligne2 || '',
                code_postal: client.code_postal || '',
                ville: client.ville || '',
                pays: client.pays || 'France'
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
   */
  searchCompteBySiret(siret: string): Observable<SiretData | null> {
    if (!siret || siret.length !== 14) {
      return of(null);
    }

    const cleanedSiret = this.cleanSiret(siret);
    const comptesUrl = `/comptes?siret=${cleanedSiret}`;
    
    console.log('[SIRET COMPTE] Recherche SIRET dans les comptes:', cleanedSiret);
    
    return this.http.get<any>(comptesUrl, {
      headers: { 'Cache-Control': 'no-cache' }
    }).pipe(
      map((comptesResponse: any) => {
        console.log('[SIRET COMPTE] Réponse HTTP brute:', comptesResponse, 'Type:', typeof comptesResponse, 'IsArray:', Array.isArray(comptesResponse));
        
        // Normaliser la réponse en tableau
        const comptes = Array.isArray(comptesResponse) ? comptesResponse : (comptesResponse ? [comptesResponse] : []);
        
        console.log('[SIRET COMPTE] Réponse normalisée:', comptes.length, 'compte(s) trouvé(s)', comptes);
        
        if (comptes && comptes.length > 0) {
          const compte = comptes[0];
          console.log('[SIRET COMPTE] Compte trouvé:', compte);
          const data: SiretData = {
            siret: cleanedSiret,
            raison_sociale: compte.raison_sociale || compte.destinataire_facture || '',
            adresse_ligne1: compte.adresse_ligne1 || '',
            adresse_ligne2: compte.adresse_ligne2 || '',
            code_postal: compte.code_postal || '',
            ville: compte.ville || '',
            pays: compte.pays || 'France'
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
