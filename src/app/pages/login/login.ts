import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, LoginDto } from '../../services/auth.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  credentials: LoginDto = { email: '', password: '' };
  isLoading = false;
  isSuccess = false;

  constructor(private router: Router, private authService: AuthService) {}

  async submit() {
    if (!this.credentials.email || !this.credentials.password) return;

    this.isLoading = true;

    try {
      const res = await this.authService.login(this.credentials);
      // Les tokens sont déjà sauvegardés dans login()
      this.isLoading = false;
      this.isSuccess = true;

      setTimeout(() => {
        this.router.navigate(['/dashboard']);
      }, 1500);
    } catch (err: any) {
      console.error('Erreur de connexion', err);
      this.isLoading = false;
      const errorMessage = err?.error?.message || err?.message || 'Email ou mot de passe incorrect';
      alert(errorMessage);
    }
  }
}
