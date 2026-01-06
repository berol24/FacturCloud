import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="isOpen" (click)="onOverlayClick()">
      <div class="modal-container" [class]="type" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-icon" [class]="type">
            <span *ngIf="type === 'success'">✓</span>
            <span *ngIf="type === 'error'">✕</span>
            <span *ngIf="type === 'warning'">⚠</span>
            <span *ngIf="type === 'info'">ℹ</span>
          </div>
          <h3 class="modal-title">{{ title }}</h3>
          <button class="modal-close" (click)="close()" *ngIf="showClose">×</button>
        </div>
        <div class="modal-body">
          <p>{{ message }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" (click)="confirm()" *ngIf="showConfirm">
            {{ confirmText }}
          </button>
          <button class="btn btn-secondary" (click)="close()" *ngIf="showCancel">
            {{ cancelText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.2s ease-in-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-container {
      background: #1a1a1a;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      animation: slideUp 0.3s ease-out;
      border: 2px solid #333;
    }

    @keyframes slideUp {
      from {
        transform: translateY(20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .modal-container.success {
      border-color: #4caf50;
    }

    .modal-container.error {
      border-color: #f44336;
    }

    .modal-container.warning {
      border-color: #ff9800;
    }

    .modal-container.info {
      border-color: #2196f3;
    }

    .modal-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px;
      border-bottom: 1px solid #333;
    }

    .modal-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: bold;
      flex-shrink: 0;
    }

    .modal-icon.success {
      background: #4caf50;
      color: white;
    }

    .modal-icon.error {
      background: #f44336;
      color: white;
    }

    .modal-icon.warning {
      background: #ff9800;
      color: white;
    }

    .modal-icon.info {
      background: #2196f3;
      color: white;
    }

    .modal-title {
      flex: 1;
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #ffffff;
    }

    .modal-close {
      background: transparent;
      border: none;
      color: #999;
      font-size: 28px;
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .modal-close:hover {
      background: #333;
      color: #fff;
    }

    .modal-body {
      padding: 24px;
      color: #cccccc;
      line-height: 1.6;
    }

    .modal-body p {
      margin: 0;
      font-size: 14px;
    }

    .modal-footer {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding: 16px 24px;
      border-top: 1px solid #333;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background: #4caf50;
      color: white;
    }

    .btn-primary:hover {
      background: #45a049;
    }

    .btn-secondary {
      background: #333;
      color: #fff;
      border: 1px solid #555;
    }

    .btn-secondary:hover {
      background: #444;
    }
  `]
})
export class ModalComponent {
  @Input() isOpen: boolean = false;
  @Input() type: 'success' | 'error' | 'warning' | 'info' = 'info';
  @Input() title: string = '';
  @Input() message: string = '';
  @Input() showClose: boolean = true;
  @Input() showConfirm: boolean = true;
  @Input() showCancel: boolean = true;
  @Input() confirmText: string = 'OK';
  @Input() cancelText: string = 'Annuler';
  @Input() closeOnOverlay: boolean = true;

  @Output() closed = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<void>();

  close() {
    this.isOpen = false;
    this.closed.emit();
  }

  confirm() {
    this.confirmed.emit();
    this.close();
  }

  onOverlayClick() {
    if (this.closeOnOverlay) {
      this.close();
    }
  }
}

