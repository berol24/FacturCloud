import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DashboardService } from '../../services/dashboard.service';
import { InvoiceService } from '../../invoice/invoice.service';
import {
  DashboardStats,
  Invoice,
  MonthlyRevenue,
  InvoiceStateBreakdown,
} from '../../models/dashboard.models';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { RevenueChartComponent } from './components/revenue-chart/revenue-chart.component';
import { StateChartComponent } from './components/state-chart/state-chart.component';
import { RecentInvoicesComponent } from './components/recent-invoices/recent-invoices.component';
import { QuickActionsComponent } from './components/quick-actions/quick-actions.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    StatsCardComponent,
    RevenueChartComponent,
    StateChartComponent,
    RecentInvoicesComponent,
    QuickActionsComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  recentInvoices: Invoice[] = [];
  monthlyRevenue: MonthlyRevenue[] = [];
  invoiceStateBreakdown: InvoiceStateBreakdown[] = [];
  isLoading = true;
  showingAllInvoices = false;

  constructor(
    private dashboardService: DashboardService,
    private invoiceService: InvoiceService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🚀 Dashboard component initialized');
    console.log('Initial values:', {
      stats: this.stats,
      invoices: this.recentInvoices,
      revenue: this.monthlyRevenue,
      breakdown: this.invoiceStateBreakdown
    });
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    console.log('Loading dashboard data...');
    this.isLoading = true;

    // Utiliser forkJoin pour charger toutes les données en parallèle
    forkJoin({
      stats: this.dashboardService.getDashboardStats(),
      invoices: this.dashboardService.getRecentInvoices(5),
      revenue: this.dashboardService.getMonthlyRevenue(),
      breakdown: this.dashboardService.getInvoiceStateBreakdown()
    }).subscribe({
      next: (results) => {
        this.stats = results.stats;
        this.recentInvoices = results.invoices;
        this.monthlyRevenue = results.revenue;
        this.invoiceStateBreakdown = results.breakdown;
        this.isLoading = false;

        // Forcer la détection de changements
        this.cdr.detectChanges();

        console.log('✅ ALL DATA LOADED:', {
          stats: this.stats,
          invoices: this.recentInvoices,
          revenue: this.monthlyRevenue,
          breakdown: this.invoiceStateBreakdown
        });
        console.log('Stats object:', JSON.stringify(this.stats, null, 2));
        console.log('Invoices length:', this.recentInvoices.length);
        console.log('Revenue length:', this.monthlyRevenue.length);
        console.log('Breakdown length:', this.invoiceStateBreakdown.length);
        console.log('isLoading:', this.isLoading);
      },
      error: (error) => {
        console.error('❌ Error loading dashboard data:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        this.isLoading = false;
      }
    });
  }

  toggleInvoicesView(): void {
    // Calculer le prochain état AVANT l'appel réseau, l'appliquer APRÈS succès
    const nextShowingAll = !this.showingAllInvoices;

    // L'API semble plafonner à 5 par défaut quand le paramètre est absent,
    // donc on force un grand limit pour "tout".
    const limit = nextShowingAll ? 999 : 5;
    const action = nextShowingAll ? 'all' : 'recent';

    console.log(`Loading ${action} invoices (${limit ?? 'all'})...`);

    this.dashboardService.getRecentInvoices(limit).subscribe({
      next: (invoices) => {
        this.recentInvoices = invoices;
        this.showingAllInvoices = nextShowingAll;
        console.log(`✅ ${action} invoices loaded:`, invoices.length, 'invoices');
      },
      error: (error) => {
        console.error(`❌ Error loading ${action} invoices:`, error);
      }
    });
  }

  onNewInvoice(): void {
    console.log('Créer nouvelle facture');
    this.router.navigate(['/create-invoice']);
  }

  onNewClient(): void {
    this.router.navigate(['/comptes/nouveau']);
  }

  onViewInvoice(invoiceId: number): void {
    console.log('Voir facture:', invoiceId);
    this.router.navigate(['/invoices', invoiceId]);
  }

  onEditInvoice(invoiceId: number): void {
    console.log('Éditer facture:', invoiceId);
    this.router.navigate(['/invoices', invoiceId]);
  }

  async onDownloadPdf(invoiceId: number): Promise<void> {
    console.log('Télécharger PDF facture:', invoiceId);
    
    try {
      // Trouver la facture pour obtenir le numéro
      const invoice = this.recentInvoices.find(inv => inv.id === invoiceId);
      const invoiceNumber = invoice?.numeroFacture || invoiceId.toString();
      
      // Télécharger le PDF
      const blob = await this.invoiceService.downloadPdf(invoiceId.toString());
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `facture-${invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      
      // Nettoyer
      window.URL.revokeObjectURL(url);
      a.remove();
      
      console.log('✅ PDF téléchargé avec succès');
    } catch (error: any) {
      console.error('❌ Erreur lors du téléchargement PDF:', error);
      alert('Erreur lors du téléchargement du PDF. Veuillez réessayer.');
    }
  }
}
