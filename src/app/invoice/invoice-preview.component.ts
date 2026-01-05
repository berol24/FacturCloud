import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceService } from './invoice.service';

@Component({
  selector: 'invoice-preview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="preview-container">
      <div class="preview-paper">
        <!-- Header -->
        <div class="invoice-header">
          <div class="header-left">
            <h1 class="invoice-title">FACTURE</h1>
            <div class="invoice-meta">
              <div class="meta-item">
                <span class="meta-label">Émise le:</span>
                <span class="meta-value">{{ invoiceDate | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>
          </div>
          <div class="header-right">
            <div class="invoice-number">FACT-{{ invoiceNumber }}</div>
          </div>
        </div>

        <!-- Émetteur et Destinataire -->
        <div class="parties-section">
          <div class="party-emetteur">
            <h3 class="section-title">Émetteur</h3>
            <div class="party-info">
              <div class="party-name">{{ getDisplayName() }}</div>
              <div class="party-details" *ngIf="svc.invoice().customer.raison_sociale || svc.invoice().customer.siret || svc.invoice().customer.adresse_ligne1">
                <div *ngIf="svc.invoice().customer.siret"><strong>SIRET:</strong> {{ svc.invoice().customer.siret }}</div>
                <div *ngIf="svc.invoice().customer.raison_sociale"><strong>Raison sociale:</strong> {{ svc.invoice().customer.raison_sociale }}</div>
                <div *ngIf="svc.invoice().customer.adresse_ligne1">{{ svc.invoice().customer.adresse_ligne1 }}</div>
                <div *ngIf="svc.invoice().customer.adresse_ligne2">{{ svc.invoice().customer.adresse_ligne2 }}</div>
                <div *ngIf="svc.invoice().customer.code_postal || svc.invoice().customer.ville">
                  {{ svc.invoice().customer.code_postal }} {{ svc.invoice().customer.ville }}
                  <span *ngIf="svc.invoice().customer.pays">, {{ svc.invoice().customer.pays }}</span>
                </div>
                <div *ngIf="svc.invoice().customer.email"><strong>Email:</strong> {{ svc.invoice().customer.email }}</div>
              </div>
            </div>
          </div>

          <div class="party-destinataire">
            <h3 class="section-title">Facturé à</h3>
            <div class="party-info">
              <div class="party-name">{{ svc.invoice().customer.destinataire_facture || 'Nom du destinataire' }}</div>
              <div class="party-details" *ngIf="svc.invoice().customer.compte_raison_sociale || svc.invoice().customer.compte_siret || svc.invoice().customer.compte_adresse_ligne1">
                <div *ngIf="svc.invoice().customer.compte_raison_sociale"><strong>Raison sociale:</strong> {{ svc.invoice().customer.compte_raison_sociale }}</div>
                <div *ngIf="svc.invoice().customer.compte_siret"><strong>SIRET:</strong> {{ svc.invoice().customer.compte_siret }}</div>
                <div *ngIf="svc.invoice().customer.compte_adresse_ligne1">{{ svc.invoice().customer.compte_adresse_ligne1 }}</div>
                <div *ngIf="svc.invoice().customer.compte_adresse_ligne2">{{ svc.invoice().customer.compte_adresse_ligne2 }}</div>
                <div *ngIf="svc.invoice().customer.compte_code_postal || svc.invoice().customer.compte_ville">
                  {{ svc.invoice().customer.compte_code_postal }} {{ svc.invoice().customer.compte_ville }}
                  <span *ngIf="svc.invoice().customer.compte_pays">, {{ svc.invoice().customer.compte_pays }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Products Table -->
        <div class="products-section">
          <table class="products-table">
            <thead>
              <tr>
                <th class="col-desc">Désignation</th>
                <th class="col-qty">Qté</th>
                <th class="col-price">Prix unit. HT</th>
                <th class="col-tva">TVA</th>
                <th class="col-total">Montant HT</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let product of svc.invoice().products; let i = index">
                <td class="col-desc">{{ product.description || '—' }}</td>
                <td class="col-qty">{{ product.qty }}</td>
                <td class="col-price">{{ product.unitPrice | number:'0.2-2' }} €</td>
                <td class="col-tva">{{ (product.tva || 20) }}%</td>
                <td class="col-total">{{ (product.qty * product.unitPrice) | number:'0.2-2' }} €</td>
              </tr>
              <tr *ngIf="svc.invoice().products.length === 0" class="empty-row">
                <td colspan="5" class="text-center">
                  <span class="empty-text">Aucun produit ajouté</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="totals-section">
          <div class="totals-container">
            <div class="total-row">
              <span class="total-label">Sous-total HT:</span>
              <span class="total-value">{{ svc.invoice().subtotal | number:'0.2-2' }} €</span>
            </div>
            <div class="total-row">
              <span class="total-label">TVA (20%):</span>
              <span class="total-value">{{ svc.invoice().tax | number:'0.2-2' }} €</span>
            </div>
            <div class="total-row total-final">
              <span class="total-label">Total TTC:</span>
              <span class="total-value">{{ svc.invoice().total | number:'0.2-2' }} €</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="invoice-footer">
          <div class="footer-note" *ngIf="svc.invoice().payment">
            <strong>Moyen de paiement:</strong> {{ svc.invoice().payment }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .preview-container {
      width: 100%;
      max-height: 85vh;
      overflow-y: auto;
      overflow-x: auto;
      padding-right: 4px;
      box-sizing: border-box;
    }

    .preview-container::-webkit-scrollbar {
      width: 8px;
    }

    .preview-container::-webkit-scrollbar-track {
      background: #1a1a1a;
      border-radius: 4px;
    }

    .preview-container::-webkit-scrollbar-thumb {
      background: #ffffff;
      border-radius: 4px;
    }

    .preview-container::-webkit-scrollbar-thumb:hover {
      background: #cccccc;
    }

    .preview-paper {
      width: 100%;
      max-width: 100%;
      background: var(--paper);
      color: var(--paper-text);
      padding: 24px;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      min-height: 500px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      box-sizing: border-box;
    }

    .invoice-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 16px;
      border-bottom: 2px solid #000;
      gap: 16px;
    }

    .invoice-title {
      margin: 0 0 12px 0;
      font-size: 24px;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .invoice-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .meta-item {
      display: flex;
      gap: 8px;
      font-size: 12px;
    }

    .meta-label {
      color: #666;
      font-weight: 500;
    }

    .meta-value {
      color: #000;
      font-weight: 600;
    }

    .invoice-number {
      font-size: 18px;
      font-weight: 700;
      color: #000;
      letter-spacing: 1px;
    }

    .parties-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }

    .party-emetteur,
    .party-destinataire {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .section-title {
      margin: 0 0 8px 0;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #666;
      border-bottom: 1px solid #e0e0e0;
      padding-bottom: 6px;
    }

    .party-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .party-name {
      font-size: 15px;
      font-weight: 700;
      color: #000;
      margin-bottom: 4px;
    }

    .party-details {
      font-size: 12px;
      color: #444;
      line-height: 1.6;
    }

    .party-details div {
      margin-bottom: 3px;
    }

    .party-details strong {
      color: #333;
      font-weight: 600;
    }

    .client-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .client-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .client-name {
      font-size: 16px;
      font-weight: 700;
      color: #000;
    }

    .client-details {
      font-size: 13px;
      color: #444;
      line-height: 1.6;
    }

    .products-section {
      flex: 1;
    }

    .products-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: auto;
      min-width: 100%;
    }

    .products-table thead {
      background: #f5f5f5;
    }

    .products-table th {
      padding: 8px 6px;
      text-align: left;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #666;
      border-bottom: 2px solid #000;
      white-space: nowrap;
    }

    .products-table th.text-right,
    .products-table th.col-qty,
    .products-table th.col-price,
    .products-table th.col-tva,
    .products-table th.col-total {
      text-align: right;
    }

    .products-table td {
      padding: 8px 6px;
      border-bottom: 1px solid #e0e0e0;
      font-size: 11px;
      color: #000;
      word-wrap: break-word;
    }

    .products-table .col-desc {
      font-weight: 500;
      min-width: 120px;
      max-width: 200px;
    }

    .products-table .col-qty {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 50px;
    }

    .products-table .col-price {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 80px;
    }

    .products-table .col-tva {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 50px;
      color: #666;
      font-size: 10px;
    }

    .products-table .col-total {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 80px;
      font-weight: 600;
    }

    .products-table .col-tva {
      color: #666;
      font-size: 11px;
    }

    .products-table .empty-row td {
      padding: 40px 16px;
      text-align: center;
      border-bottom: none;
    }

    .empty-text {
      color: #999;
      font-style: italic;
    }

    .totals-section {
      display: flex;
      justify-content: flex-end;
    }

    .totals-container {
      width: 100%;
      max-width: 280px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-left: auto;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      font-size: 14px;
    }

    .total-label {
      color: #333;
      font-weight: 500;
    }

    .total-value {
      color: #000;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .total-final {
      padding-top: 12px;
      border-top: 2px solid #000;
      font-size: 18px;
      font-weight: 700;
    }

    .total-final .total-label {
      font-size: 18px;
    }

    .total-final .total-value {
      font-size: 20px;
    }

    .invoice-footer {
      padding-top: 24px;
      border-top: 1px solid #e0e0e0;
      font-size: 12px;
      color: #666;
    }

    .footer-note {
      display: flex;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .preview-paper {
        padding: 16px;
      }

      .invoice-header {
        flex-direction: column;
        gap: 12px;
      }
      
      .invoice-title {
        font-size: 20px;
      }
      
      .parties-section {
        grid-template-columns: 1fr;
        gap: 16px;
      }
      
      .totals-container {
        width: 100%;
        max-width: 100%;
      }
      
      .products-table th,
      .products-table td {
        padding: 6px 4px;
        font-size: 10px;
      }
      
      .products-table .col-desc {
        min-width: 100px;
        max-width: 150px;
      }
    }
  `]
})
export class InvoicePreviewComponent implements OnInit {
  invoiceNumber: string = '';
  invoiceDate: Date = new Date();

  constructor(public svc: InvoiceService) {}

  ngOnInit() {
    const timestamp = Date.now();
    this.invoiceNumber = timestamp.toString().slice(-6);
    this.invoiceDate = new Date();
  }

  getDisplayName(): string {
    const customer = this.svc.invoice().customer;
    return customer.name || customer.raison_sociale || 'Nom de l\'entreprise';
  }
}
