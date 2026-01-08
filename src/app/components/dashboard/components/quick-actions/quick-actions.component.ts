import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-quick-actions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="quick-actions">
      <h2>Actions Rapides</h2>
      <div class="actions-grid">
        <button class="action-btn primary" (click)="onNewInvoiceClick()">
          <span class="icon">📄</span>
          <span class="text">Nouvelle Facture</span>
        </button>
        <button *ngIf="isAdmin" class="action-btn secondary" (click)="onNewClientClick()">
          <span class="icon">👤</span>
          <span class="text">Nouveau Client</span>
        </button>
        <button *ngIf="isAdmin" class="action-btn tertiary" (click)="onManageUsersClick()">
          <span class="icon">👥</span>
          <span class="text">Gérer les Utilisateurs</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .quick-actions {
      margin-bottom: 2.5rem;
    }

    .quick-actions h2 {
      font-size: 1.3rem;
      color: #fff;
      margin-bottom: 1rem;
      font-weight: 600;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .action-btn {
      background: rgba(255, 255, 255, 0.03);
      border: 1.5px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      transition: all 0.3s ease;
      font-family: inherit;
    }

    .action-btn:hover {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.15);
      transform: translateY(-3px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .action-btn.primary:hover {
      border-color: rgba(100, 200, 255, 0.5);
      box-shadow: 0 10px 30px rgba(100, 200, 255, 0.2);
    }

    .action-btn.secondary:hover {
      border-color: rgba(139, 92, 246, 0.5);
      box-shadow: 0 10px 30px rgba(139, 92, 246, 0.2);
    }

    .action-btn.tertiary:hover {
      border-color: rgba(34, 197, 94, 0.5);
      box-shadow: 0 10px 30px rgba(34, 197, 94, 0.2);
    }

    .icon {
      font-size: 2rem;
    }

    .text {
      color: #fff;
      font-size: 0.95rem;
      font-weight: 600;
      letter-spacing: 0.3px;
    }

    @media (max-width: 768px) {
      .actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class QuickActionsComponent implements OnInit {
  @Output() newInvoice = new EventEmitter<void>();
  @Output() newClient = new EventEmitter<void>();
  isAdmin = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
  }

  onNewInvoiceClick() {
    this.newInvoice.emit();
  }

  onNewClientClick() {
    this.newClient.emit();
  }

  onManageUsersClick() {
    this.router.navigate(['/users']);
  }
}