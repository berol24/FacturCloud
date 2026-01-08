import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

/**
 * Service utilitaire pour construire les URLs de l'API
 * Utilise environment.apiUrl si défini, sinon utilise des chemins relatifs
 */
@Injectable({
  providedIn: 'root'
})
export class ApiUrlService {
  /**
   * Construire une URL complète pour un endpoint de l'API
   * @param endpoint Le chemin de l'endpoint (ex: '/auth/login', '/clients', etc.)
   * @returns L'URL complète ou le chemin relatif selon la configuration
   */
  buildUrl(endpoint: string): string {
    // Enlever le slash initial s'il existe pour éviter les doubles slashes
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.substring(1) : endpoint;
    
    if (environment.apiUrl) {
      // Construire l'URL complète
      const baseUrl = environment.apiUrl.endsWith('/') 
        ? environment.apiUrl.slice(0, -1) 
        : environment.apiUrl;
      return `${baseUrl}/${cleanEndpoint}`;
    }
    
    // Retourner le chemin relatif pour le proxy
    return `/${cleanEndpoint}`;
  }
}

