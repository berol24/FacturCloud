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
                <th class="col-unite">Unité</th>
                <th class="col-qty">Qté</th>
                <th class="col-price">Prix unit. HT</th>
                <th class="col-tva">TVA</th>
                <th class="col-total">Montant HT</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let product of svc.invoice().products; let i = index">
                <td class="col-desc">{{ product.description || '—' }}</td>
                <td class="col-unite">{{ product.unite || 'unité' }}</td>
                <td class="col-qty">{{ product.qty }}</td>
                <td class="col-price">{{ formatNumber(product.unitPrice) }} €</td>
                <td class="col-tva">{{ (product.tva || 20) }}%</td>
                <td class="col-total">{{ formatNumber(product.qty * product.unitPrice) }} €</td>
              </tr>
              <tr *ngIf="svc.invoice().products.length === 0" class="empty-row">
                <td colspan="6" class="text-center">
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
              <span class="total-label">Total HT</span>
              <span class="total-value">{{ formatNumber(getSubtotal()) }} €</span>
            </div>
            <div class="total-row">
              <span class="total-label">TVA</span>
              <span class="total-value">{{ formatNumber(getTax()) }} €</span>
            </div>
            <div class="total-row total-final">
              <span class="total-label">Total TTC</span>
              <span class="total-value">{{ formatNumber(getTotal()) }} €</span>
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
      max-height: none;
      overflow-y: visible;
      overflow-x: visible;
      padding: 0;
      box-sizing: border-box;
      background: transparent;
    }


    .preview-paper {
      width: 100%;
      max-width: 100%;
      background: #ffffff;
      color: #000000;
      padding: 28px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      min-height: auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
      box-sizing: border-box;
      page-break-inside: avoid;
      height: auto;
      margin: 0;
    }
    
    @media (max-width: 768px) {
      .preview-paper {
        padding: 20px;
        gap: 20px;
      }
    }

    @media print {
      .preview-container {
        max-height: none;
        overflow: visible;
      }

      .preview-paper {
        page-break-after: avoid;
        page-break-inside: avoid;
        padding: 20px;
        gap: 16px;
        max-height: none;
        height: auto;
        min-height: auto;
        box-shadow: none;
        border-radius: 0;
      }
    }

    .invoice-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 20px;
      border-bottom: 3px solid #000;
      gap: 24px;
      margin-bottom: 10px;
    }

    .invoice-title {
      margin: 0 0 16px 0;
      font-size: 28px;
      font-weight: 900;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #000;
    }
    
    @media (max-width: 992px) {
      .invoice-title {
        font-size: 24px;
        letter-spacing: 1.5px;
      }
    }
    
    @media (max-width: 768px) {
      .invoice-title {
        font-size: 20px;
        letter-spacing: 1px;
        margin-bottom: 12px;
      }
    }
    
    @media (max-width: 480px) {
      .invoice-title {
        font-size: 18px;
        letter-spacing: 0.5px;
        margin-bottom: 10px;
      }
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
      font-size: 20px;
      font-weight: 700;
      color: #000;
      letter-spacing: 1.5px;
      padding: 8px 16px;
      background: #f8f8f8;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    
    @media (max-width: 768px) {
      .invoice-number {
        font-size: 16px;
        padding: 6px 12px;
        letter-spacing: 1px;
      }
    }
    
    @media (max-width: 480px) {
      .invoice-number {
        font-size: 14px;
        padding: 5px 10px;
        letter-spacing: 0.5px;
      }
    }

    .parties-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
      margin-top: 20px;
      page-break-inside: avoid;
    }
    
    @media (max-width: 768px) {
      .parties-section {
        grid-template-columns: 1fr;
        gap: 20px;
        margin-bottom: 24px;
      }
    }

    .party-emetteur,
    .party-destinataire {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .section-title {
      margin: 0 0 12px 0;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #333;
      border-bottom: 2px solid #000;
      padding-bottom: 8px;
    }

    .party-info {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px;
      background: #fafafa;
      border-radius: 6px;
      border: 1px solid #e0e0e0;
    }
    
    @media (max-width: 768px) {
      .party-info {
        padding: 12px;
        gap: 8px;
      }
    }
    
    @media (max-width: 480px) {
      .party-info {
        padding: 10px;
        gap: 6px;
      }
    }

    .party-name {
      font-size: 16px;
      font-weight: 700;
      color: #000;
      margin-bottom: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e0e0e0;
    }

    .party-details {
      font-size: 13px;
      color: #333;
      line-height: 1.8;
    }

    .party-details div {
      margin-bottom: 6px;
      padding: 4px 0;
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
      page-break-inside: avoid;
      max-height: calc(100vh - 400px);
      overflow-y: auto;
      min-height: 0;
      margin-top: 30px;
      margin-bottom: 30px;
      padding: 20px;
      background: #fafafa;
      border-radius: 6px;
      border: 1px solid #e0e0e0;
    }

    @media print {
      .preview-container {
        max-height: none;
        overflow: visible;
        padding: 0;
      }

      .preview-paper {
        page-break-after: avoid;
        page-break-inside: avoid;
        padding: 20px;
        gap: 16px;
        max-height: none;
        height: auto;
        min-height: auto;
        box-shadow: none;
        border-radius: 0;
      }
      
      .products-section {
        max-height: none;
        overflow-y: visible;
        min-height: auto;
        flex: 0 1 auto;
      }
      
      .products-table {
        page-break-inside: auto;
      }
      
      .products-table thead {
        display: table-header-group;
      }
      
      .products-table tbody tr {
        page-break-inside: avoid;
        page-break-after: auto;
      }

      .invoice-header {
        padding-bottom: 12px;
        margin-bottom: 12px;
        page-break-after: avoid;
      }

      .parties-section {
        margin-bottom: 16px;
        gap: 16px;
        page-break-inside: avoid;
      }

      .totals-section {
        margin-top: 20px;
        page-break-inside: avoid;
        page-break-before: avoid;
      }

      .invoice-footer {
        page-break-inside: avoid;
        margin-top: 20px;
      }
    }

    .products-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      table-layout: auto;
      min-width: 100%;
      background: #ffffff;
      border-radius: 4px;
      overflow: hidden;
    }

    .products-table thead {
      background: #2c3e50;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .products-table th {
      padding: 16px 12px;
      text-align: left;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #ffffff;
      border-bottom: 3px solid #1a252f;
      white-space: nowrap;
    }

    .products-table th.text-right,
    .products-table th.col-unite,
    .products-table th.col-qty,
    .products-table th.col-price,
    .products-table th.col-tva,
    .products-table th.col-total {
      text-align: right;
    }

    .products-table td {
      padding: 16px 12px;
      border-bottom: 1px solid #e8e8e8;
      font-size: 13px;
      color: #000;
      word-wrap: break-word;
      vertical-align: middle;
      line-height: 1.6;
      background: #ffffff;
    }

    .products-table tbody tr:hover {
      background: #f8f9fa;
    }

    .products-table tbody tr:last-child td {
      border-bottom: none;
    }

    .products-table .col-desc {
      font-weight: 600;
      min-width: 200px;
      max-width: 300px;
      padding-right: 20px;
      color: #000;
    }

    .products-table .col-unite {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 100px;
      font-size: 12px;
      color: #555;
      padding-left: 16px;
      padding-right: 16px;
    }

    .products-table .col-qty {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 80px;
      padding-left: 16px;
      padding-right: 16px;
      font-weight: 600;
    }

    .products-table .col-price {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 140px;
      padding-left: 16px;
      padding-right: 16px;
      font-weight: 600;
    }

    .products-table .col-tva {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 100px;
      color: #555;
      font-size: 12px;
      padding-left: 16px;
      padding-right: 16px;
    }

    .products-table .col-total {
      text-align: right;
      font-variant-numeric: tabular-nums;
      width: 140px;
      font-weight: 700;
      padding-left: 16px;
      padding-right: 16px;
      color: #000;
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
      margin-top: 40px;
      padding-top: 30px;
      clear: both;
      width: 100%;
      min-height: 120px;
    }

    .totals-container {
      width: 100%;
      max-width: 400px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-left: auto;
      background: #ffffff;
      padding: 24px 28px;
      border-radius: 6px;
      border: 2px solid #000;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      font-size: 15px;
      min-height: 32px;
    }

    .total-label {
      color: #000;
      font-weight: 600;
      flex: 1;
    }

    .total-value {
      color: #000;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      min-width: 120px;
      text-align: right;
      display: block;
    }

    .total-final {
      padding-top: 12px;
      margin-top: 8px;
      border-top: 2px solid #000;
      font-size: 18px;
      font-weight: 700;
    }

    .total-final .total-label {
      font-size: 18px;
      font-weight: 700;
    }

    .total-final .total-value {
      font-size: 20px;
      font-weight: 700;
    }

    .invoice-footer {
      padding-top: 24px;
      margin-top: 30px;
      border-top: 2px solid #e0e0e0;
      font-size: 13px;
      color: #555;
      page-break-inside: avoid;
      background: #fafafa;
      padding: 20px;
      border-radius: 6px;
    }

    .footer-note {
      display: flex;
      gap: 8px;
      padding: 8px 0;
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
    // S'assurer que les totaux sont recalculés
    this.svc.recalcTotals();
  }

  getDisplayName(): string {
    const customer = this.svc.invoice().customer;
    return customer.name || customer.raison_sociale || 'Nom de l\'entreprise';
  }

  formatNumber(value: number): string {
    if (value === null || value === undefined || isNaN(value)) return '0,00';
    const num = Number(value);
    if (num === 0) return '0,00';
    
    // Formater manuellement pour éviter les problèmes
    const fixed = Math.abs(num).toFixed(2);
    const parts = fixed.split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1];
    
    // Ajouter des espaces comme séparateurs de milliers
    integerPart = integerPart.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ');
    
    // Ajouter le signe négatif si nécessaire
    const sign = num < 0 ? '-' : '';
    
    return sign + integerPart + ',' + decimalPart;
  }

  getSubtotal(): number {
    const invoice = this.svc.invoice();
    if (!invoice || !invoice.products || invoice.products.length === 0) {
      return 0;
    }
    const subtotal = invoice.products.reduce((sum: number, p: any) => {
      const qty = Number(p.qty) || 0;
      const price = Number(p.unitPrice) || 0;
      const lineTotal = qty * price;
      return sum + lineTotal;
    }, 0);
    console.log('[PREVIEW] Subtotal calculé:', subtotal, 'depuis', invoice.products.length, 'produits');
    return subtotal;
  }

  getTax(): number {
    const invoice = this.svc.invoice();
    if (!invoice || !invoice.products || invoice.products.length === 0) {
      return 0;
    }
    const tax = invoice.products.reduce((sum: number, p: any) => {
      const qty = Number(p.qty) || 0;
      const price = Number(p.unitPrice) || 0;
      const tvaRate = Number(p.tva) || 20;
      const lineTotal = qty * price;
      const lineTax = lineTotal * (tvaRate / 100);
      return sum + lineTax;
    }, 0);
    console.log('[PREVIEW] TVA calculée:', tax);
    return tax;
  }

  getTotal(): number {
    const subtotal = this.getSubtotal();
    const tax = this.getTax();
    const total = subtotal + tax;
    console.log('[PREVIEW] Total calculé:', total, '(HT:', subtotal, '+ TVA:', tax, ')');
    return total;
  }
}
