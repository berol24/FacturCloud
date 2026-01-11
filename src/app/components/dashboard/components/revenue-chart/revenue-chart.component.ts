import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonthlyRevenue } from '../../../../models/dashboard.models';

@Component({
  selector: 'app-revenue-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <h2>Chiffre d'Affaires par Mois</h2>
      <div class="chart-content">
        <div class="bars-container">
          <div *ngFor="let item of data" class="bar-group">
            <div class="bar-wrapper">
              <div
                class="bar"
                [style.height]="getBarHeight(item.revenue) + '%'"
              ></div>
            </div>
            <div class="bar-label">{{ item.month }}</div>
            <div class="bar-value">€{{ item.revenue.toFixed(0) }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./revenue-chart.component.css'],
})
export class RevenueChartComponent implements OnInit, OnChanges {
  @Input() data: MonthlyRevenue[] = [];

  maxRevenue = 0;

  ngOnInit(): void {
    this.calculateMaxRevenue();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.calculateMaxRevenue();
    }
  }

  private calculateMaxRevenue(): void {
    this.maxRevenue = Math.max(
      ...this.data.map((item) => item.revenue),
      1000
    );
  }

  getBarHeight(value: number): number {
    return (value / this.maxRevenue) * 100;
  }
}
