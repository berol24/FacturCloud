import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-create-company',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create-company.html',
  styleUrls: ['./create-company.css'],
})
export class CreateCompanyComponent implements OnInit {
  isLoading = false;
  isSubmitting = false;

  companyFormData = {
    nom: '',
    email: '',
    siret: '',
    raison_sociale: '',
    adresse_ligne1: '',
    adresse_ligne2: '',
    code_postal: '',
    ville: '',
    pays: 'France',
    commentaire: '',
    iban: '', // IBAN de l'entreprise
    bic: '', // BIC de l'entreprise
  };

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.authService.isAdmin()) {
      alert('Seuls les administrateurs peuvent créer des entreprises');
      this.router.navigate(['/dashboard']);
      return;
    }
  }

  onSubmit(): void {
    if (!this.companyFormData.nom || !this.companyFormData.nom.trim()) {
      alert('Le nom de l\'entreprise est requis');
      return;
    }

    this.isSubmitting = true;
    const apiUrl = environment.production ? `${environment.apiUrl}/clients/additional` : '/clients/additional';
    this.http.post(apiUrl, this.companyFormData).subscribe({
      next: async (response: any) => {
        // 1️⃣ Mettre à jour le cache des entreprises côté frontend immédiatement
        try {
          const cached = localStorage.getItem('userCompanies');
          const companies = cached ? JSON.parse(cached) : [];
          const newCompany = {
            id: response?.id,
            nom: this.companyFormData.nom,
            email: this.companyFormData.email || response?.email || '',
            siret: this.companyFormData.siret || '',
            raison_sociale: this.companyFormData.raison_sociale || '',
            role: 'Admin',
          };

          if (Array.isArray(companies)) {
            const withoutExisting = companies.filter((c: any) => (c.id || c.clientId) !== newCompany.id);
            withoutExisting.push(newCompany);
            localStorage.setItem('userCompanies', JSON.stringify(withoutExisting));
          } else {
            localStorage.setItem('userCompanies', JSON.stringify([newCompany]));
          }

          if (response?.id) {
            this.authService.setCurrentClientId(response.id);
          }
        } catch (e) {
          console.error('Erreur lors de la mise à jour du cache des entreprises après création:', e);
        }

        // 2️⃣ Rafraîchir le JWT pour que la liste des clients dans le token soit à jour
        try {
          await this.authService.refreshTokens();
        } catch (e) {
          console.error('Erreur lors du rafraîchissement du token après création d\'entreprise:', e);
        }

        alert('Entreprise créée avec succès !');
        this.router.navigate(['/profile']);
      },
      error: (error) => {
        console.error('Erreur lors de la création de l\'entreprise:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la création de l\'entreprise';
        alert(errorMessage);
        this.isSubmitting = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/profile']);
  }
}

