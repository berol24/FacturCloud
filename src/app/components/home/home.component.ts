import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container">
      <div class="home-content">
        <h1>Bienvenue sur MyInvoice</h1>
        <p>Gérez vos factures facilement</p>
        <a routerLink="/dashboard" class="btn-dashboard">
          Accéder au Dashboard
        </a>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 20px;
    }

    .home-content {
      text-align: center;
      max-width: 500px;
    }

    h1 {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      color: #fff;
    }

    p {
      font-size: 1.2rem;
      color: #ccc;
      margin-bottom: 2rem;
    }

    .btn-dashboard {
      display: inline-block;
      padding: 12px 30px;
      background-color: #fff;
      color: #000;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
      transition: all 0.3s ease;
    }

    .btn-dashboard:hover {
      background-color: #ccc;
      transform: translateY(-2px);
    }
  `]
})
export class HomeComponent {}
