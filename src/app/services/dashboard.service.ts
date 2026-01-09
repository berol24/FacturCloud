import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import {
  DashboardStats,
  Invoice,
  MonthlyRevenue,
  InvoiceStateBreakdown,
} from '../models/dashboard.models';

interface DashboardResponse {
  stats: {
    draftInvoices: number;
    publishedInvoices: number;
    totalClientsCount: number;
    unpaidInvoices: number;
    monthlyTotal: number;
  };
  recentInvoices: Array<{
    id: number;
    numeroFacture: string;
    compteName: string | null;
    etat: string;
    paidStatus: string;
    dateEmission: string;
    totalTTC: number;
    totalHT: number;
    totalTVA: number;
    devise: string;
  }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  invoiceStateBreakdown: Array<{ state: string; count: number; percentage: number }>;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private get apiUrl(): string {
    return environment.production 
      ? `${environment.apiUrl}/dashboard` 
      : 'http://localhost:3000/dashboard';
  }
  private authService = inject(AuthService);

  constructor(private http: HttpClient) {
    console.log('📍 DashboardService initialized');
  }

  /**
   * Retourne les headers avec le token JWT
   */
  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    const isLoggedIn = this.authService.isLoggedIn();
    const userInfo = this.authService.getUserInfo();
    
    console.log('🔐 [Dashboard Headers] Token:', token ? `${token.substring(0, 20)}...` : 'ABSENT');
    console.log('🔐 [Dashboard Headers] isLoggedIn:', isLoggedIn);
    console.log('🔐 [Dashboard Headers] userInfo:', userInfo);
    
    if (!token) {
      console.warn('⚠️ [Dashboard] Pas de token ! Les données ne seront pas filtrées.');
    }
    
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  /**
   * Récupère les données du dashboard
   * ✅ Pas de cache - toujours faire un appel frais avec le token actuel
   * ✅ Le filtrage par client est fait côté backend via le token JWT
   */
  private getDashboard(): Observable<DashboardResponse> {
    const url = `${this.apiUrl}?limit=5`;
    console.log('📡 [Dashboard] Appel API:', url);

    return this.http.get<DashboardResponse>(url, { headers: this.getHeaders() }).pipe(
      tap(response => {
        console.log('🔄 Dashboard data fetched from API:', response);
      }),
      catchError(error => {
        console.error('❌ Error fetching dashboard data:', error);
        // Retourner des données vides en cas d'erreur
        return of({
          stats: {
            draftInvoices: 0,
            publishedInvoices: 0,
            totalClientsCount: 0,
            unpaidInvoices: 0,
            monthlyTotal: 0,
          },
          recentInvoices: [],
          monthlyRevenue: [],
          invoiceStateBreakdown: [],
        });
      })
    );
  }

  /**
   * Récupère les statistiques du dashboard
   */
  getDashboardStats(): Observable<DashboardStats> {
    return this.getDashboard().pipe(
      map(response => {
        console.log('📊 Stats extracted:', response.stats);
        return response.stats ?? {
          draftInvoices: 0,
          publishedInvoices: 0,
          totalClientsCount: 0,
          unpaidInvoices: 0,
          monthlyTotal: 0,
        };
      })
    );
  }

  /**
   * Récupère les factures récentes avec possibilité de limiter le nombre
   * IMPORTANT: Ne pas utiliser le cache pour les requêtes avec limit différent
   */
  getRecentInvoices(limit?: number): Observable<Invoice[]> {
    console.log(`🔍 getRecentInvoices called with limit: ${limit ?? 'all'}`);

    // Toujours faire un appel frais pour garantir le bon nombre de factures
    return this.fetchInvoices(limit);
  }

  /**
   * Récupère le chiffre d'affaires mensuel
   */
  getMonthlyRevenue(): Observable<MonthlyRevenue[]> {
    return this.getDashboard().pipe(
      map(response => {
        const revenue = response.monthlyRevenue ?? [];
        console.log('💰 Revenue extracted:', revenue);
        return revenue;
      })
    );
  }

  /**
   * Récupère la répartition des factures par état
   */
  getInvoiceStateBreakdown(): Observable<InvoiceStateBreakdown[]> {
    return this.getDashboard().pipe(
      map(response => {
        const breakdown = response.invoiceStateBreakdown ?? [];
        console.log('📈 Breakdown extracted:', breakdown);
        return breakdown;
      })
    );
  }

  /**
   * Méthode privée pour faire un appel HTTP avec une limite spécifique
   * Le filtrage par client est fait côté backend via le token JWT
   */
  private fetchInvoices(limit?: number): Observable<Invoice[]> {
    // ✅ Ne plus envoyer clientId - le backend filtre via le token JWT
    let url = this.apiUrl;
    if (typeof limit === 'number') {
      url += `?limit=${limit}`;
    }

    console.log(`📡 Fetching invoices from API with limit: ${limit}`);
    console.log(`📡 URL: ${url}`);

    return this.http.get<DashboardResponse>(url, { headers: this.getHeaders() }).pipe(
      tap(response => {
        console.log(`📥 Raw response from API:`, response);
        console.log(`📥 Number of invoices in response: ${response.recentInvoices?.length || 0}`);
      }),
      map(response => {
        const invoices = response.recentInvoices ?? [];
        console.log(`📋 Invoices fetched (limit ${limit}): ${invoices.length}`);
        console.log(`📋 All invoice numbers:`, invoices.map(inv => inv.numeroFacture));

        const mapped = this.mapInvoices(invoices);
        console.log(`📋 Mapped invoices: ${mapped.length}`);

        return mapped;
      }),
      catchError(error => {
        console.error(`❌ Error fetching invoices (limit ${limit}):`, error);
        return of([]);
      })
    );
  }

  /**
   * Mappe les factures du backend vers le modèle frontend
   * Ne limite PAS le nombre ici, c'est fait par le backend
   */
  private mapInvoices(invoices: any[]): Invoice[] {
    return invoices.map(inv => ({
      id: inv.id,
      numeroFacture: inv.numeroFacture,
      clientName: inv.compteName,
      etat: inv.etat as any,
      paidStatus: inv.paidStatus as any,
      dateEmission: new Date(inv.dateEmission),
      totalTTC: inv.totalTTC,
      totalHT: inv.totalHT,
      totalTVA: inv.totalTVA,
      devise: inv.devise,
    }));
  }
}