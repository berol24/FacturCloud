import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type CardColor = 'primary' | 'success' | 'danger' | 'warning' | 'info';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="'stats-card ' + colorClass">
      <div class="card-header">
        <span class="icon">{{ icon }}</span>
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
  @Input() color: CardColor = 'primary';

  get colorClass(): string {
    return this.color;
  }
}
