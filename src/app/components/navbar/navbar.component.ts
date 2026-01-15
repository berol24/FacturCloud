import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

interface Company {
  id: number;
  nom: string;
  email?: string;
  siret?: string;
  raison_sociale?: string;
  role: 'Admin' | 'Utilisateur';
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  isMenuOpen = false;
  companies: Company[] = [];
  selectedCompanyId: number | null = null;
  isCompanyDropdownOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Charger d'abord depuis le cache pour un affichage immédiat
    const cachedCompanies = localStorage.getItem('userCompanies');
    if (cachedCompanies) {
      try {
        const companies = JSON.parse(cachedCompanies);
        this.companies = companies;
        const storedClientId = this.authService.getCurrentClientId();
        if (storedClientId && companies.some((c: Company) => c.id === storedClientId)) {
          this.selectedCompanyId = storedClientId;
        } else if (companies.length > 0) {
          this.selectedCompanyId = companies[0].id;
          this.authService.setCurrentClientId(this.selectedCompanyId);
        }
      } catch (e) {
        console.error('Erreur lors du parsing des entreprises en cache:', e);
      }
    }
    // Si le cache est vide ou ne contient pas de nom, utiliser le JWT pour afficher immédiatement des noms lisibles
    if ((!this.companies || this.companies.length === 0) && this.authService.getAllClients) {
      const jwtCompanies = this.authService.getAllClients();
      if (jwtCompanies && jwtCompanies.length > 0) {
        this.companies = jwtCompanies.map((c: any) => ({ 
          id: c.clientId || c.id, 
          nom: c.nom || `Entreprise ${c.clientId || c.id}`, // Utiliser uniquement nom, pas raison_sociale
          role: c.role || 'Utilisateur' 
        }));
        // Si pas encore de sélection, définir par défaut
        if (!this.selectedCompanyId && this.companies.length > 0) {
          const storedClientId = this.authService.getCurrentClientId();
          if (storedClientId && this.companies.some(c => c.id === storedClientId)) {
            this.selectedCompanyId = storedClientId;
          } else {
            this.selectedCompanyId = this.companies[0].id;
            this.authService.setCurrentClientId(this.selectedCompanyId);
          }
        }
      }
    }
    
    // Ensuite charger depuis l'API pour avoir les données à jour
    this.loadCompanies();
    this.selectedCompanyId = this.authService.getCurrentClientId();
  }

  ngOnDestroy(): void {
    // Cleanup si nécessaire
  }

  loadCompanies(): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }

    // D'abord, essayer de charger depuis localStorage pour un affichage immédiat
    const cachedCompanies = localStorage.getItem('userCompanies');
    if (cachedCompanies) {
      try {
        const companies = JSON.parse(cachedCompanies);
        this.companies = companies;
        const storedClientId = this.authService.getCurrentClientId();
        if (storedClientId && companies.some((c: Company) => c.id === storedClientId)) {
          this.selectedCompanyId = storedClientId;
        } else if (companies.length > 0) {
          this.selectedCompanyId = companies[0].id;
          this.authService.setCurrentClientId(this.selectedCompanyId);
        }
      } catch (e) {
        console.error('Erreur lors du parsing des entreprises en cache:', e);
      }
    }

    // Ensuite, charger depuis l'API pour avoir les noms réels et à jour
    const apiUrl = environment.production ? `${environment.apiUrl}/clients/my-companies` : '/clients/my-companies';
    this.http.get<Company[]>(apiUrl).subscribe({
      next: (companies) => {
        if (companies && companies.length > 0) {
          // S'assurer que chaque entreprise a un nom (utiliser nom, pas raison_sociale)
          this.companies = companies.map(c => ({
            ...c,
            nom: c.nom || `Entreprise ${c.id}` // Utiliser uniquement nom, jamais raison_sociale pour l'affichage
          }));
          // Stocker dans localStorage pour utilisation future
          localStorage.setItem('userCompanies', JSON.stringify(this.companies));
          
          // Si pas de sélection, prendre la première ou celle du localStorage
          if (!this.selectedCompanyId) {
            const storedClientId = this.authService.getCurrentClientId();
            if (storedClientId && companies.some(c => c.id === storedClientId)) {
              this.selectedCompanyId = storedClientId;
            } else {
              this.selectedCompanyId = companies[0].id;
              this.authService.setCurrentClientId(this.selectedCompanyId);
            }
          } else {
            // Vérifier que la sélection actuelle existe toujours
            if (!companies.some(c => c.id === this.selectedCompanyId)) {
              this.selectedCompanyId = companies[0].id;
              this.authService.setCurrentClientId(this.selectedCompanyId);
            }
          }
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des entreprises:', error);
        // En cas d'erreur, utiliser le cache ou le JWT comme fallback
        if (!this.companies || this.companies.length === 0) {
          const jwtCompanies = this.authService.getAllClients();
          if (jwtCompanies && jwtCompanies.length > 0) {
            this.companies = jwtCompanies.map((c: any) => ({
              id: c.clientId || c.id,
              nom: c.nom || `Entreprise ${c.clientId || c.id}`,
              role: c.role || 'Utilisateur'
            }));
            this.selectedCompanyId = this.authService.getCurrentClientId();
          }
        }
      }
    });
  }

  onCompanyChange(companyId: number): void {
    this.selectedCompanyId = companyId;
    this.authService.setCurrentClientId(companyId);
    this.isCompanyDropdownOpen = false;
    
    // Utiliser le router pour naviguer sans recharger complètement
    // Cela évite les problèmes de token expiré
    const currentRoute = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentRoute]);
    });
  }

  toggleCompanyDropdown(): void {
    this.isCompanyDropdownOpen = !this.isCompanyDropdownOpen;
  }

  getCurrentCompanyName(): string {
    // D'abord vérifier dans la liste chargée
    if (this.selectedCompanyId && this.companies.length > 0) {
      const company = this.companies.find(c => c.id === this.selectedCompanyId);
      if (company && company.nom) {
        return company.nom;
      }
    }
    
    // Si pas trouvé, chercher dans le cache
    const cachedCompanies = localStorage.getItem('userCompanies');
    if (cachedCompanies && this.selectedCompanyId) {
      try {
        const companies = JSON.parse(cachedCompanies);
        const cachedCompany = companies.find((c: Company) => c.id === this.selectedCompanyId);
        if (cachedCompany && cachedCompany.nom) {
          return cachedCompany.nom;
        }
      } catch (e) {
        console.error('Erreur lors du parsing des entreprises en cache:', e);
      }
    }
    
    // Si toujours pas trouvé, utiliser le JWT
    if (this.selectedCompanyId) {
      const jwtCompanies = this.authService.getAllClients();
      if (jwtCompanies && jwtCompanies.length > 0) {
        const jwtCompany = jwtCompanies.find((c: any) => (c.clientId || c.id) === this.selectedCompanyId);
        if (jwtCompany && jwtCompany.nom) {
          return jwtCompany.nom;
        }
      }
    }
    
    if (!this.selectedCompanyId) {
      return 'Sélectionner une entreprise';
    }
    
    return `Entreprise ${this.selectedCompanyId}`;
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
}
