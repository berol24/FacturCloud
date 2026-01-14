import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { InvoiceService } from './invoice.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'invoice-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="list-container">
      <header class="list-header">
        <div class="header-content">
          <h1>Factures</h1>
          <p class="subtitle">Gérez vos factures</p>
        </div>
      </header>

      <div class="list-content">
        <div *ngIf="isLoading()" class="loading-state">
          <p>Chargement des factures...</p>
        </div>

        <div *ngIf="!isLoading() && invoices.length === 0" class="empty-state">
          <div class="empty-icon">📄</div>
          <h3>Aucune facture</h3>
          <p>Créez votre première facture pour commencer</p>
          <button class="btn-primary" (click)="createNew()">
            Créer une facture
          </button>
        </div>

        <div *ngIf="!isLoading() && invoices.length > 0" class="invoices-grid">
          <div *ngFor="let invoice of invoices" class="invoice-card">
            <div class="card-header">
              <div class="invoice-id">#{{ invoice.numero_facture && !invoice.numero_facture.startsWith('TEMP-') ? invoice.numero_facture : 'Brouillon' }}</div>
              <div class="invoice-date">{{ formatDate(invoice.date_emission || invoice.date) }}</div>
            </div>
            <div class="card-body">
              <div class="invoice-info">
                <div class="info-item">
                  <span class="label">Client:</span>
                  <span class="value">{{ invoice.client?.nom || invoice.client?.name || 'N/A' }}</span>
                </div>
                <div class="info-item" *ngIf="invoice.type">
                  <span class="label">Type:</span>
                  <span class="value">{{ invoice.type }}</span>
                </div>
              </div>
              <div class="invoice-total">
                <span class="total-label">Total TTC:</span>
                <span class="total-value">{{ formatCurrency(invoice.total_ttc || invoice.total) }}</span>
              </div>
            </div>
            <div class="card-footer">
              <button 
                (click)="viewDetails(invoice)" 
                class="btn-link"
                [disabled]="!invoice.id && !invoice.numero_facture">
                Voir les détails →
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="errorMessage()" class="error-state">
          <p class="error-text">{{ errorMessage() }}</p>
          <button class="btn-secondary" (click)="refresh()">Réessayer</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: #0a0a0a;
    }

    .list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 24px;
      min-height: 100vh;
    }

    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      gap: 24px;
      flex-wrap: wrap;
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 700;
      color: #ffffff;
    }

    .subtitle {
      margin: 0;
      color: #888888;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .list-content {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .loading-state,
    .empty-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 24px;
      text-align: center;
    }

    .empty-icon {
      font-size: 64px;
      margin-bottom: 24px;
    }

    .empty-state h3,
    .error-state h3 {
      margin: 0 0 12px 0;
      font-size: 24px;
      font-weight: 600;
      color: #ffffff;
    }

    .empty-state p,
    .error-state p {
      margin: 0 0 24px 0;
      color: #888888;
      font-size: 14px;
    }

    .error-text {
      color: #dc3545 !important;
      margin-bottom: 16px !important;
    }

    .invoices-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }

    .invoice-card {
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      transition: all 0.2s ease;
      cursor: pointer;
    }

    .invoice-card:hover {
      border-color: #ffffff;
      box-shadow: 0 2px 8px rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 16px;
      border-bottom: 1px solid #2a2a2a;
    }

    .invoice-id {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: 0.5px;
    }

    .invoice-date {
      font-size: 12px;
      color: #888888;
      font-weight: 500;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
    }

    .invoice-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
    }

    .info-item .label {
      color: #888888;
      font-weight: 500;
    }

    .info-item .value {
      color: #ffffff;
      font-weight: 500;
    }

    .invoice-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid #2a2a2a;
    }

    .total-label {
      font-size: 14px;
      color: #888888;
      font-weight: 500;
    }

    .total-value {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      font-variant-numeric: tabular-nums;
    }

    .card-footer {
      padding-top: 16px;
      border-top: 1px solid #2a2a2a;
    }

    .btn-link {
      display: inline-block;
      color: #ffffff;
      font-weight: 500;
      font-size: 14px;
      text-decoration: none;
      transition: color 0.2s ease;
      border: 1px solid #ffffff;
      padding: 8px 16px;
      border-radius: 6px;
    }

    .btn-link:hover {
      color: #000000;
      background: #ffffff;
      text-decoration: none;
    }

    .btn-primary,
    .btn-secondary {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      text-decoration: none;
      display: inline-block;
    }

    .btn-primary {
      background: #ffffff;
      color: #000000;
      border: 1px solid #ffffff;
    }

    .btn-primary:hover {
      background: #000000;
      color: #ffffff;
      border-color: #ffffff;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 255, 255, 0.2);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: #1a1a1a;
      color: #ffffff;
      border: 1px solid #2a2a2a;
    }

    .btn-secondary:hover {
      background: #2a2a2a;
      border-color: #ffffff;
    }

    .loading-state p,
    .empty-state p,
    .error-state p {
      color: #cccccc;
    }

    @media (max-width: 768px) {
      .list-container {
        padding: 16px;
      }

      .list-header {
        flex-direction: column;
      }

      .header-actions {
        width: 100%;
      }

      .header-actions button {
        flex: 1;
      }

      .invoices-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class InvoiceListComponent implements OnInit {
  invoices: any[] = [];
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(
    private svc: InvoiceService,
    private router: Router,
    private authService: AuthService
  ) {}

  isAuthenticated() {
    return this.authService.isLoggedIn();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  ngOnInit(): void {
    this.load();
  }

  async load() {
    this.isLoading.set(true);
    this.errorMessage.set('');
    try {
      this.invoices = await this.svc.findAll();

      // Tri: plus récent -> plus ancien
      this.invoices = [...this.invoices].sort((a, b) => {
        const aDate = new Date(a?.publish_date || a?.date_emission || a?.created_at || 0).getTime();
        const bDate = new Date(b?.publish_date || b?.date_emission || b?.created_at || 0).getTime();
        if (aDate !== bDate) return bDate - aDate;
        const aId = Number(a?.id || 0);
        const bId = Number(b?.id || 0);
        return bId - aId;
      });
    } catch (e: any) {
      console.error(e);
      this.errorMessage.set('Impossible de récupérer les factures. ' + (e?.message || String(e)));
    } finally {
      this.isLoading.set(false);
    }
  }

  refresh() {
    this.load();
  }

  createNew() {
    this.router.navigate(['/create-invoice']);
  }

  formatDate(date: string | Date): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  formatCurrency(amount: number): string {
    if (!amount && amount !== 0) return 'N/A';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
  }

  viewDetails(invoice: any) {
    // Utiliser l'ID numérique pour éviter toute ambiguïté si plusieurs entreprises ont le même numero_facture
    const id = invoice.id;
    if (id) {
      console.log('[VIEW] Navigation vers facture:', { id, invoiceId: invoice.id, numero: invoice.numero_facture });
      this.router.navigate(['/invoices', String(id)]);
    } else {
      console.error('Invoice ID not found:', invoice);
      alert('Impossible d\'afficher les détails: ID de facture manquant');
    }
  }
}
