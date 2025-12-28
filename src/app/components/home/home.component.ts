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
        <div class="home-buttons">
          <a routerLink="/login" class="btn btn-login">
            Se connecter
          </a>
          <a routerLink="/dashboard" class="btn btn-dashboard">
            Accéder au Dashboard
          </a>
        </div>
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

    .home-buttons {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-block;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
    }

    .btn-login {
      background-color: #007bff;
      color: #fff;
    }

    .btn-login:hover {
      background-color: #0056b3;
      transform: translateY(-2px);
    }

    .btn-dashboard {
      background-color: #fff;
      color: #000;
    }

    .btn-dashboard:hover {
      background-color: #ccc;
      transform: translateY(-2px);
    }
  `]
})
export class HomeComponent {}
