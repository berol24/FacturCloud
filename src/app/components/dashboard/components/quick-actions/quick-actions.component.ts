import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-quick-actions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="quick-actions">
      <h3>Actions Rapides</h3>
      <div class="actions-grid">
        <button class="action-btn primary" (click)="onNewInvoice()">
          <span class="icon">📄</span>
          <span class="label">Nouvelle Facture</span>
        </button>
        <button class="action-btn secondary" (click)="onNewClient()">
          <span class="icon">👤</span>
          <span class="label">Nouveau Client</span>
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./quick-actions.component.css'],
})
export class QuickActionsComponent {
  @Output() newInvoice = new EventEmitter<void>();
  @Output() newClient = new EventEmitter<void>();

  onNewInvoice(): void {
    this.newInvoice.emit();
  }

  onNewClient(): void {
    this.newClient.emit();
  }
}
