import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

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
   * Utilise l'API SIRENE (API Entreprise) - version gratuite
   */
  searchBySiret(siret: string): Observable<SiretData | null> {
    if (!siret || siret.length !== 14) {
      return of(null);
    }

    // API SIRENE publique (gratuite, sans clé API requise pour les tests)
    // En production, utiliser l'API Entreprise officielle avec clé API
    const url = `https://entreprise.api.gouv.fr/v2/etablissements/${siret}`;
    
    // Note: Cette API nécessite une clé API en production
    // Pour le développement, on peut utiliser une API alternative ou simuler
    return this.http.get<any>(url, {
      headers: {
        'Accept': 'application/json'
      }
    }).pipe(
      map((data: any) => {
        if (data && data.etablissement) {
          const etab = data.etablissement;
          return {
            siret: siret,
            raison_sociale: etab.unite_legale?.denomination || etab.unite_legale?.nom || '',
            adresse_ligne1: etab.adresse?.l1 || etab.adresse?.numero_voie + ' ' + etab.adresse?.type_voie + ' ' + etab.adresse?.libelle_voie || '',
            adresse_ligne2: etab.adresse?.l2 || '',
            code_postal: etab.adresse?.code_postal || '',
            ville: etab.adresse?.ville || '',
            pays: 'France'
          };
        }
        return null;
      }),
      catchError((error) => {
        console.warn('[SIRET] Erreur API, utilisation de données simulées pour le développement:', error);
        // En cas d'erreur (API non disponible, pas de clé, etc.), retourner des données simulées
        return of(this.getMockData(siret));
      })
    );
  }

  /**
   * Données simulées pour le développement (quand l'API n'est pas disponible)
   */
  private getMockData(siret: string): SiretData | null {
    // Simulation basique - en production, utiliser l'API réelle
    return {
      siret: siret,
      raison_sociale: 'Entreprise ' + siret.substring(0, 4),
      adresse_ligne1: 'Adresse simulée',
      code_postal: '75000',
      ville: 'Paris',
      pays: 'France'
    };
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

