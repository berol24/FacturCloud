import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceStateBreakdown } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-state-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <h2>Répartition par État</h2>
      <div class="chart-content">
        <svg class="pie-chart" viewBox="0 0 120 120">
          <circle
            *ngFor="let segment of segments; let i = index"
            [attr.cx]="60"
            [attr.cy]="60"
            [attr.r]="50"
            [attr.fill]="'none'"
            [attr.stroke]="colors[i]"
            [attr.stroke-width]="12"
            [attr.stroke-dasharray]="segment.dashArray"
            [attr.stroke-dashoffset]="segment.dashOffset"
            [attr.transform]="'rotate(' + segment.rotation + ' 60 60)'"
          />
        </svg>

        <div class="legend">
          <div *ngFor="let item of data; let i = index" class="legend-item">
            <span class="legend-color" [style.background]="colors[i]"></span>
            <span class="legend-label">{{ getStateLabelFr(item.state) }}</span>
            <span class="legend-value">{{ item.count }} ({{ item.percentage.toFixed(1) }}%)</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./state-chart.component.css'],
})
export class StateChartComponent implements OnInit, OnChanges {
  @Input() data: InvoiceStateBreakdown[] = [];

  colors = ['#f39c12', '#3498db', '#27ae60', '#e74c3c'];

  segments: Array<{
    dashArray: number;
    dashOffset: number;
    rotation: number;
  }> = [];

  ngOnInit(): void {
    this.calculateSegments();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.calculateSegments();
    }
  }

  private calculateSegments(): void {
    const circumference = 2 * Math.PI * 50;
    let currentOffset = 0;

    this.segments = this.data.map((item) => {
      const percentage = item.percentage / 100;
      const dashArray = circumference * percentage;
      const dashOffset = currentOffset;
      const rotation = (currentOffset / circumference) * 360;

      currentOffset += dashArray;

      return {
        dashArray,
        dashOffset: -dashOffset,
        rotation,
      };
    });
  }

  getStateLabelFr(state: string): string {
    const labels: { [key: string]: string } = {
      brouillon: 'Brouillon',
      finalise: 'Finalisée',
      publie: 'Publiée',
      annule: 'Annulée',
    };
    return labels[state] || state;
  }
}
