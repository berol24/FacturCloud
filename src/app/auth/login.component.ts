import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ErrorHandlerUtil } from '../utils/error-handler.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <h1>Connexion</h1>
          <p class="subtitle">Connectez-vous pour créer des factures</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="votre@email.com"
              [class.error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
            />
            <span
              class="error-message"
              *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
            >
              Un email valide est requis
            </span>
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
            />
            <span
              class="error-message"
              *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
            >
              Le mot de passe est requis
            </span>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn-primary"
              [disabled]="loginForm.invalid || isLoading()"
            >
              <span *ngIf="!isLoading()">Se connecter</span>
              <span *ngIf="isLoading()">Connexion...</span>
            </button>
          </div>

          <div class="message" *ngIf="message()" [class.error]="isError()" [class.success]="!isError()">
            {{ message() }}
          </div>
        </form>

        <div class="login-footer">
          <p class="hint">Utilisez vos identifiants pour accéder au système</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 24px;
      background: var(--bg);
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 40px;
      box-shadow: var(--shadow-lg);
    }

    .login-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .login-header h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      color: var(--accent);
    }

    .subtitle {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-weight: 500;
      font-size: 14px;
      color: var(--accent);
    }

    .form-group input {
      width: 100%;
      padding: 12px 16px;
      font-size: 14px;
    }

    .form-group input.error {
      border-color: var(--danger);
    }

    .error-message {
      font-size: 12px;
      color: var(--danger);
    }

    .form-actions {
      margin-top: 8px;
    }

    .form-actions button {
      width: 100%;
    }

    .message {
      padding: 12px 16px;
      border-radius: var(--radius);
      font-size: 14px;
      text-align: center;
    }

    .message.success {
      background: rgba(68, 255, 68, 0.1);
      border: 1px solid var(--success);
      color: var(--success);
    }

    .message.error {
      background: rgba(255, 68, 68, 0.1);
      border: 1px solid var(--danger);
      color: var(--danger);
    }

    .login-footer {
      margin-top: 24px;
      text-align: center;
    }

    .hint {
      margin: 0;
      font-size: 12px;
      color: var(--muted);
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = signal(false);
  message = signal('');
  isError = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    // If already logged in, redirect
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.message.set('');
      this.isError.set(false);

      try {
        await this.authService.login(this.loginForm.value);
        this.message.set('Connexion réussie ! Redirection...');
        this.isError.set(false);
        
        // Redirect after successful login
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1000);
      } catch (error: any) {
        const errorMsg = ErrorHandlerUtil.extractErrorMessage(error);
        this.message.set(errorMsg);
        this.isError.set(true);
      } finally {
        this.isLoading.set(false);
      }
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
    }
  }
}

