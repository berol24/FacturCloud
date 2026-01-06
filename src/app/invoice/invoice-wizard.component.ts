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
      background: #0a0a0a;
      padding: 32px 24px;
    }

    .wizard-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .wizard {
      background: #1a1a1a;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      border: 1px solid #2a2a2a;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }

    .wizard-header {
      padding: 32px 40px;
      border-bottom: 2px solid #2a2a2a;
      background: #111111;
    }

    .header-content h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
      color: #ffffff;
    }

    .subtitle {
      margin: 0;
      color: #888888;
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
      background: #1a1a1a;
      border: 2px solid #2a2a2a;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 16px;
      color: #888888;
      transition: all 0.3s ease;
    }

    .step-item.active .step-number {
      background: #ffffff;
      color: #000000;
      border-color: #ffffff;
      box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.2);
    }

    .step-item.completed .step-number {
      background: #888888;
      color: #ffffff;
      border-color: #888888;
    }

    .step-label {
      font-size: 12px;
      font-weight: 500;
      color: #888888;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .step-item.active .step-label {
      color: #ffffff;
    }

    .step-connector {
      width: 60px;
      height: 2px;
      background: #2a2a2a;
      margin-top: -20px;
      transition: background 0.3s ease;
    }

    .step-connector.completed {
      background: #888888;
    }

    .wizard-content {
      display: flex;
      gap: 24px;
      padding: 24px;
      min-height: 600px;
    }

    .form-section {
      flex: 1;
      min-width: 0;
    }

    .preview-section {
      width: 550px;
      flex-shrink: 0;
      min-width: 0;
    }

    .preview-sticky {
      position: sticky;
      top: 32px;
      background: #ffffff;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
      max-height: calc(100vh - 100px);
      overflow-y: auto;
      overflow-x: hidden;
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
    }
    
    .preview-sticky:hover {
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .preview-sticky::-webkit-scrollbar {
      width: 6px;
    }
    
    .preview-sticky::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 3px;
    }
    
    .preview-sticky::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }
    
    .preview-sticky::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }

    .preview-title {
      margin: 0 0 24px 0;
      font-size: 16px;
      font-weight: 700;
      color: #1e293b;
      padding-bottom: 16px;
      border-bottom: 2px solid #e2e8f0;
      text-transform: uppercase;
      letter-spacing: 1px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
  
    @media (max-width: 1400px) {
      .preview-section {
        width: 520px;
      }
    }

    @media (max-width: 1200px) {
      .wizard-content {
        flex-direction: column;
        gap: 32px;
      }

      .preview-section {
        width: 100%;
        order: -1;
      }

      .preview-sticky {
        position: relative;
        top: 0;
        max-height: none;
      }
    }
    
    @media (max-width: 992px) {
      .preview-section {
        width: 100%;
      }
      
      .preview-sticky {
        padding: 20px;
        border-radius: 12px;
      }
      
      .preview-title {
        font-size: 14px;
        margin-bottom: 20px;
        padding-bottom: 12px;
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
      this.router.navigate(['/invoices']);
    }, 1500);
  }
}
