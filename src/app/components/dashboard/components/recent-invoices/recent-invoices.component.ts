import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Invoice } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-recent-invoices',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-container">
      <div class="table-header">
        <h2>Factures Récentes</h2>
        <a href="javascript:void(0)" class="view-all" (click)="viewAll.emit()">{{ buttonText }}</a>
      </div>

      <div class="table-wrapper">
        <table class="invoices-table">
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Date</th>
              <th>État</th>
              <th>Paiement</th>
              <th>Montant HT</th>
              <th>Montant TTC</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let invoice of invoices; trackBy: trackByInvoiceId">
              <td class="numero">{{ invoice.numeroFacture }}</td>
              <td>{{ invoice.dateEmission | date: 'dd/MM/yyyy' }}</td>
              <td>
                <span [class]="'badge badge-' + invoice.etat">
                  {{ getEtatLabelFr(invoice.etat) }}
                </span>
              </td>
              <td>
                <span [class]="'badge badge-' + invoice.paidStatus">
                  {{ getPaidStatusLabelFr(invoice.paidStatus) }}
                </span>
              </td>
              <td class="amount">{{ invoice.totalHT.toFixed(2) }} €</td>
              <td class="amount-ttc">{{ invoice.totalTTC.toFixed(2) }} €</td>
              <td class="actions">
                <button class="btn-icon" (click)="viewInvoice.emit(invoice.id)" title="Voir">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
                <button 
                  *ngIf="invoice.etat !== 'publie'" 
                  class="btn-icon" 
                  (click)="editInvoice.emit(invoice.id)" 
                  title="Éditer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button 
                  *ngIf="invoice.etat === 'publie'" 
                  class="btn-icon" 
                  (click)="downloadPdf.emit(invoice.id)" 
                  title="Télécharger PDF"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrls: ['./recent-invoices.component.css'],
})
export class RecentInvoicesComponent implements OnChanges {
  @Input() invoices: Invoice[] = [];
  @Input() showingAll: boolean = false;
  @Output() viewAll = new EventEmitter<void>();
  @Output() viewInvoice = new EventEmitter<number>();
  @Output() editInvoice = new EventEmitter<number>();
  @Output() downloadPdf = new EventEmitter<number>();

  ngOnChanges(changes: SimpleChanges): void {
    console.log('📄 RecentInvoices received data:', this.invoices.length, 'invoices');
    console.log('📄 Changes:', changes);
    if (changes['invoices']) {
      console.log('📄 Invoice IDs:', this.invoices.map(i => i.numeroFacture));
    }
  }

  get buttonText(): string {
    return this.showingAll ? 'Voir moins ←' : 'Voir toutes →';
  }

  trackByInvoiceId(index: number, invoice: Invoice): number {
    return invoice.id;
  }

  getEtatLabelFr(etat: string): string {
    const labels: { [key: string]: string } = {
      brouillon: 'Brouillon',
      finalise: 'Finalisée',
      publie: 'Publiée',
      annule: 'Annulée',
    };
    return labels[etat] || etat;
  }

  getPaidStatusLabelFr(status: string): string {
    const labels: { [key: string]: string } = {
      non_paye: 'Non payée',
      partiellement_paye: 'Partiellement payée',
      paye: 'Payée',
    };
    return labels[status] || status;
  }
}
