import { Component, signal } from '@angular/core';
import { InvoiceService } from './invoice.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CustomerStepComponent } from './customer-step.component';
import { ProductsStepComponent } from './products-step.component';
import { ReviewStepComponent } from './review-step.component';
import { InvoicePreviewComponent } from './invoice-preview.component';

@Component({
  selector: 'app-invoice-wizard',
  standalone: true,
  imports: [CommonModule, CustomerStepComponent, ProductsStepComponent, ReviewStepComponent, InvoicePreviewComponent],
  template: `
    <div class="wizard-container">
      <div class="wizard">
        <header class="wizard-header">
          <div class="header-content">
            <h1>Créer une facture</h1>
            <p class="subtitle">Remplissez les informations étape par étape</p>
          </div>
          <div class="steps-indicator">
            <div class="step-item" [class.active]="step() >= 0" [class.completed]="step() > 0">
              <div class="step-number">1</div>
              <span class="step-label">Client</span>
            </div>
            <div class="step-connector" [class.completed]="step() > 0"></div>
            <div class="step-item" [class.active]="step() >= 1" [class.completed]="step() > 1">
              <div class="step-number">2</div>
              <span class="step-label">Produits</span>
            </div>
            <div class="step-connector" [class.completed]="step() > 1"></div>
            <div class="step-item" [class.active]="step() >= 2" [class.completed]="step() > 2">
              <div class="step-number">3</div>
              <span class="step-label">Validation</span>
            </div>
          </div>
        </header>
        
        <section class="wizard-content">
          <div class="form-section">
            <customer-step *ngIf="step() === 0" (nextStep)="next()"></customer-step>
            <products-step *ngIf="step() === 1" (prev)="prev()" (next)="next()"></products-step>
            <review-step *ngIf="step() === 2" (prev)="prev()" (saved)="onInvoiceSaved()"></review-step>
          </div>
          
          <div class="preview-section">
            <div class="preview-sticky">
              <h3 class="preview-title">Aperçu en temps réel</h3>
              <invoice-preview></invoice-preview>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: var(--bg);
      padding: 32px 24px;
    }

    .wizard-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .wizard {
      background: var(--card);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border-light);
      box-shadow: var(--shadow-lg);
    }

    .wizard-header {
      padding: 32px 40px;
      border-bottom: 2px solid var(--border);
      background: var(--bg-secondary);
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }

    .subtitle {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    .steps-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin-top: 32px;
    }

    .step-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      position: relative;
    }

    .step-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--card);
      border: 2px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 16px;
      color: var(--muted);
      transition: all 0.3s ease;
    }

    .step-item.active .step-number {
      background: var(--accent);
      color: var(--paper-text);
      border-color: var(--accent);
      box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.1);
    }

    .step-item.completed .step-number {
      background: var(--success);
      color: var(--paper-text);
      border-color: var(--success);
    }

    .step-label {
      font-size: 12px;
      font-weight: 500;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .step-item.active .step-label {
      color: var(--accent);
    }

    .step-connector {
      width: 60px;
      height: 2px;
      background: var(--border);
      margin-top: -20px;
      transition: background 0.3s ease;
    }

    .step-connector.completed {
      background: var(--success);
    }

    .wizard-content {
      display: flex;
      gap: 32px;
      padding: 40px;
      min-height: 600px;
    }

    .form-section {
      flex: 1;
      min-width: 0;
    }

    .preview-section {
      width: 450px;
      flex-shrink: 0;
    }

    .preview-sticky {
      position: sticky;
      top: 32px;
    }

    .preview-title {
      margin: 0 0 20px 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--accent);
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }

    @media (max-width: 1200px) {
      .wizard-content {
        flex-direction: column;
      }

      .preview-section {
        width: 100%;
      }

      .preview-sticky {
        position: relative;
        top: 0;
      }
    }

    @media (max-width: 768px) {
      :host {
        padding: 16px;
      }

      .wizard-header {
        padding: 24px;
      }

      .wizard-content {
        padding: 24px;
      }

      .steps-indicator {
        gap: 8px;
      }

      .step-connector {
        width: 30px;
      }

      .step-number {
        width: 32px;
        height: 32px;
        font-size: 14px;
      }

      .step-label {
        font-size: 10px;
      }
    }
  `]
})
export class InvoiceWizardComponent {
  step = signal(0);

  constructor(private router: Router, private svc: InvoiceService) {
    // reset shared invoice state when opening the wizard to avoid leftover preview data
    this.svc.resetInvoice();
  }

  next() {
    this.step.update((s) => Math.min(2, s + 1));
  }

  prev() {
    this.step.update((s) => Math.max(0, s - 1));
  }

  onInvoiceSaved() {
    // After saving, navigate to list
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1500);
  }
}
