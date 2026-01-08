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
                <button class="btn-icon" (click)="viewInvoice.emit(invoice.id)" title="Voir">👁️</button>
                <button class="btn-icon" (click)="editInvoice.emit(invoice.id)" title="Éditer">✏️</button>
                <button class="btn-icon" (click)="downloadPdf.emit(invoice.id)" title="PDF">📄</button>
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
