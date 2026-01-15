import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceService } from './invoice.service';

@Component({
  selector: 'review-step',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="step-container">
      <div class="step-header">
        <h2>Validation et envoi</h2>
        <p class="step-description">Vérifiez les informations avant d'envoyer la facture</p>
      </div>

      <div class="review-content">
        <div class="review-section">
          <h3>Informations du compte</h3>
          <div class="info-card">
            <div class="info-row" *ngIf="svc.invoice().customer.destinataire_facture">
              <span class="label">Destinataire:</span>
              <span class="value">{{ svc.invoice().customer.destinataire_facture }}</span>
            </div>
            <div class="info-row" *ngIf="svc.invoice().customer.raison_sociale">
              <span class="label">Raison sociale:</span>
              <span class="value">{{ svc.invoice().customer.raison_sociale }}</span>
            </div>
            <div class="info-row" *ngIf="svc.invoice().customer.siret">
              <span class="label">SIRET:</span>
              <span class="value">{{ svc.invoice().customer.siret }}</span>
            </div>
            <div class="info-row" *ngIf="svc.invoice().customer.adresse_ligne1">
              <span class="label">Adresse:</span>
              <span class="value">
                {{ svc.invoice().customer.adresse_ligne1 }}
                <span *ngIf="svc.invoice().customer.adresse_ligne2">, {{ svc.invoice().customer.adresse_ligne2 }}</span>
              </span>
            </div>
            <div class="info-row" *ngIf="svc.invoice().customer.code_postal || svc.invoice().customer.ville">
              <span class="label">Ville:</span>
              <span class="value">
                {{ svc.invoice().customer.code_postal }} {{ svc.invoice().customer.ville }}
                <span *ngIf="svc.invoice().customer.pays">, {{ svc.invoice().customer.pays }}</span>
              </span>
            </div>
          </div>
        </div>

        <div class="review-section">
          <h3>Totaux</h3>
          <div class="totals-card">
            <div class="total-row">
              <span>Sous-total HT:</span>
              <strong>{{ svc.invoice().subtotal | number:'1.2-2' }} €</strong>
            </div>
            <div class="total-row">
              <span>TVA (20%):</span>
              <strong>{{ svc.invoice().tax | number:'1.2-2' }} €</strong>
            </div>
            <div class="total-row final">
              <span>Total TTC:</span>
              <strong>{{ svc.invoice().total | number:'1.2-2' }} €</strong>
            </div>
          </div>
        </div>

        <div class="review-section">
          <h3>Mode de paiement</h3>
          <div class="payment-card">
            <label class="payment-label">Sélectionnez le mode de paiement :</label>
            <select 
              class="payment-select"
              [value]="svc.invoice().payment || ''"
              (change)="onPaymentChange($event)"
            >
              <option value="">-- Sélectionner --</option>
              <option value="cheque">Chèque</option>
              <option value="virement">Virement bancaire</option>
              <option value="carte">Carte bancaire</option>
              <option value="autre">Autre</option>
            </select>
            <div class="payment-display" *ngIf="svc.invoice().payment">
              <span class="payment-label">Mode sélectionné :</span>
              <span class="payment-value">{{ formatPaymentMethod(svc.invoice().payment || '') }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-secondary" (click)="prev.emit()">
          ← Précédent
        </button>
        <button
          type="button"
          class="btn-primary"
          (click)="send()"
          [disabled]="isLoading() || !canSave()"
        >
          <span *ngIf="!isLoading()">✓ Envoyer la facture</span>
          <span *ngIf="isLoading()">Envoi en cours...</span>
        </button>
      </div>

      <div class="message" *ngIf="message()" [class.error]="isError()" [class.success]="!isError()">
        {{ message() }}
      </div>
    </div>
  `,
  styles: [`
    .step-container {
      animation: fadeIn 0.3s ease;
    }

    .step-header {
      margin-bottom: 32px;
    }

    .step-header h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--accent);
    }

    .step-description {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    .review-content {
      display: flex;
      flex-direction: column;
      gap: 32px;
      margin-bottom: 40px;
    }

    .review-section h3 {
      margin: 0 0 20px 0;
      font-size: 20px;
      font-weight: 700;
      color: var(--accent);
      padding-bottom: 12px;
      border-bottom: 2px solid var(--border);
    }

    .info-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding: 12px 0;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-row .label {
      font-weight: 600;
      color: var(--muted);
      min-width: 140px;
      font-size: 14px;
    }

    .info-row .value {
      color: var(--accent);
      text-align: right;
      flex: 1;
      font-size: 14px;
      font-weight: 500;
    }

    .totals-card {
      background: var(--bg-secondary);
      border: 2px solid var(--border);
      border-radius: var(--radius);
      padding: 24px 28px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 15px;
      padding: 8px 0;
    }

    .total-row.final {
      padding-top: 16px;
      margin-top: 8px;
      border-top: 3px solid var(--border);
      font-size: 20px;
      font-weight: 700;
    }

    .total-row strong {
      font-weight: 700;
      color: var(--accent);
      font-variant-numeric: tabular-nums;
    }

    .payment-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .payment-label {
      font-weight: 600;
      color: var(--muted);
      font-size: 14px;
      margin-bottom: 8px;
    }

    .payment-select {
      width: 100%;
      padding: 12px 16px;
      background: #2a2a2a;
      border: 2px solid #444;
      border-radius: var(--radius);
      color: #ffffff;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .payment-select:hover {
      background: #333;
      border-color: #666;
    }

    .payment-select:focus {
      outline: none;
      background: #333;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
    }

    .payment-select option {
      background: #2a2a2a;
      color: #ffffff;
      padding: 10px;
    }

    .payment-display {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-top: 1px solid var(--border);
      margin-top: 8px;
    }

    .payment-value {
      color: var(--accent);
      font-weight: 600;
      font-size: 15px;
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }

    .form-actions button {
      flex: 1;
    }

    .message {
      margin-top: 20px;
      padding: 16px;
      border-radius: var(--radius);
      font-size: 14px;
      text-align: center;
      animation: slideIn 0.3s ease;
    }

    .message.success {
      background: rgba(68, 255, 68, 0.1);
      border: 1px solid var(--success);
      color: var(--success);
    }

    .message.error {
      background: rgba(255, 68, 68, 0.1);
      border: 1px solid var(--danger);
      color: var(--danger);
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class ReviewStepComponent {
  @Output() prev = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  isLoading = signal(false);
  message = signal('');
  isError = signal(false);

  constructor(public svc: InvoiceService) {}

  onPaymentChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const value = select.value;
    this.svc.setPayment(value);
  }

  formatPaymentMethod(method: string): string {
    const mapping: Record<string, string> = {
      'cheque': 'Chèque',
      'virement': 'Virement bancaire',
      'carte': 'Carte bancaire',
      'autre': 'Autre'
    };
    return mapping[method.toLowerCase()] || method;
  }

  canSave(): boolean {
    const invoice = this.svc.invoice();
    return invoice.customer.name.length > 0 && invoice.products.length > 0 && invoice.total > 0;
  }

  async send() {
    if (!this.canSave()) {
      this.message.set('Veuillez remplir toutes les informations requises');
      this.isError.set(true);
      return;
    }

    // Check if user is authenticated
    const token = localStorage.getItem('auth_token') || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('access_token');
    if (!token) {
      this.message.set('Vous devez être connecté pour créer une facture. Veuillez vous authentifier via l\'endpoint /auth/login.');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.message.set('');
    this.isError.set(false);

    try {
      // Ensure totals are up-to-date before sending
      if ((this.svc as any).recalcTotals) {
        (this.svc as any).recalcTotals();
      } else if ((this.svc as any).recalc) {
        (this.svc as any).recalc();
      }
      const res = await this.svc.sendInvoice();
      this.message.set('Facture créée avec succès !');
      this.isError.set(false);
      this.saved.emit();
      
      // Reset invoice after successful save
      setTimeout(() => {
        this.svc.setCustomer({ name: '' });
        this.svc.setProducts([]);
      }, 2000);
    } catch (e: any) {
      const errorMsg = e?.message || String(e);
      let userMessage = 'Erreur lors de l\'envoi: ' + errorMsg;
      
      // Provide more helpful error messages
      if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
        userMessage = 'Erreur d\'authentification: Vous devez être connecté pour créer une facture. Veuillez vous connecter et réessayer.';
      }
      
      this.message.set(userMessage);
      this.isError.set(true);
      console.error('Failed to send invoice:', e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
