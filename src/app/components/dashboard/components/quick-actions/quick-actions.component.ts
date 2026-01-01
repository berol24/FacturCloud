import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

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

  constructor(private router: Router) {}

  onNewInvoice(): void {
    // Rediriger directement vers la page de création
    this.router.navigate(['/create-invoice']);
    // Émettre aussi l'événement pour compatibilité
    this.newInvoice.emit();
  }

  onNewClient(): void {
    // Rediriger directement vers la page de création de client
    this.router.navigate(['/comptes/nouveau']);
    // Émettre aussi l'événement pour compatibilité
    this.newClient.emit();
  }
}
