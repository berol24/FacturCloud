import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, shareReplay, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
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
  private apiUrl = 'http://localhost:3000/dashboard';
  private clientId: number | null = null;

  // Cache de la réponse dashboard avec shareReplay
  private dashboard$: Observable<DashboardResponse> | null = null;

  // Subject pour forcer le rechargement si nécessaire
  private refreshSubject = new BehaviorSubject<void>(undefined);

  constructor(private http: HttpClient, private authService: AuthService) {
    // Récupérer le clientId depuis le token
    this.clientId = this.authService.getFirstClientId();
    console.log('📍 DashboardService initialized with clientId:', this.clientId);
  }

  /**
   * Initialise ou retourne le cache du dashboard
   */
  private getDashboard(): Observable<DashboardResponse> {
    if (!this.clientId) {
      console.error('❌ No clientId available');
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
    }

    if (!this.dashboard$) {
      const url = `${this.apiUrl}?clientId=${this.clientId}&limit=5`;

      this.dashboard$ = this.http.get<DashboardResponse>(url).pipe(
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
        }),
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }

    return this.dashboard$;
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
   * Force le rechargement des données du dashboard
   */
  refreshDashboard(): void {
    console.log('🔄 Refreshing dashboard data...');
    this.dashboard$ = null;
    this.refreshSubject.next();
  }

  /**
   * Méthode privée pour faire un appel HTTP avec une limite spécifique
   */
  private fetchInvoices(limit?: number): Observable<Invoice[]> {
    let url = `${this.apiUrl}?clientId=${this.clientId}`;
    if (typeof limit === 'number') {
      url += `&limit=${limit}`;
    }

    console.log(`📡 Fetching invoices from API with limit: ${limit}`);
    console.log(`📡 URL: ${url}`);

    return this.http.get<DashboardResponse>(url).pipe(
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

  /**
   * Change le client actif et force le rechargement
   */
  setClientId(clientId: number): void {
    if (this.clientId !== clientId) {
      this.clientId = clientId;
      this.refreshDashboard();
    }
  }

  /**
   * Retourne l'ID du client actif
   */
  getClientId(): number | null {
    return this.clientId;
  }
}
