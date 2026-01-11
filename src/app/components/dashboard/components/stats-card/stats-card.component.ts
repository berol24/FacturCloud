import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type CardColor = 'primary' | 'success' | 'danger' | 'warning' | 'info';
type IconType = 'draft' | 'published' | 'revenue' | 'clients' | 'unpaid' | '';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="'stats-card ' + colorClass">
      <div class="card-header">
        <span class="icon">
          <ng-container [ngSwitch]="iconType">
            <!-- Draft Icon -->
            <svg *ngSwitchCase="'draft'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
            </svg>
            <!-- Published Icon -->
            <svg *ngSwitchCase="'published'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <!-- Revenue Icon -->
            <svg *ngSwitchCase="'revenue'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
            <!-- Clients Icon -->
            <svg *ngSwitchCase="'clients'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <!-- Unpaid Icon -->
            <svg *ngSwitchCase="'unpaid'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <!-- Fallback for old icon prop -->
            <span *ngSwitchDefault>{{ icon }}</span>
          </ng-container>
        </span>
        <h3>{{ title }}</h3>
      </div>
      <div class="card-value">
        {{ value }}
      </div>
    </div>
  `,
  styleUrls: ['./stats-card.component.css'],
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = 0;
  @Input() icon: string = '';
  @Input() iconType: IconType = '';
  @Input() color: CardColor = 'primary';

  get colorClass(): string {
    return this.color;
  }
}
