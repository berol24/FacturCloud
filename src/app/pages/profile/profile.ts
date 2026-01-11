import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

interface UserProfile {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  actif: boolean;
  isSaasAdmin: boolean;
  clients: Array<{
    id: number;
    nom: string;
    role: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class ProfileComponent implements OnInit {
  isLoading = true; // Commencer avec isLoading = true
  isSaving = false;
  isSavingEmail = false;
  isSavingPassword = false;
  isSavingCompany = false;
  showEmailForm = false;
  showPasswordForm = false;
  showCompanyForm: { [key: number]: boolean } = {};
  isAdmin = false;
  currentClientId: number | null = null;
  isEditingProfile = false; // Mode édition pour les informations personnelles
  
  // Initialiser le profil avec une structure vide pour éviter les erreurs
  profile: UserProfile | null = {
    id: 0,
    prenom: '',
    nom: '',
    email: '',
    actif: true,
    isSaasAdmin: false,
    clients: [],
    createdAt: '',
    updatedAt: ''
  };

  // Formulaire profil
  profileForm = {
    prenom: '',
    nom: '',
  };

  // Formulaire email
  emailForm = {
    email: '',
    confirmEmail: '',
  };

  // Formulaire mot de passe
  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  // Formulaire entreprise
  companyForms: { [key: number]: any } = {};
  isLoadingCompanyData: { [key: number]: boolean } = {};
  // garder les subscriptions pour éviter des affectations "stales" (réponses HTTP dépassées)
  private companyDataSubscriptions: { [key: number]: Subscription | null } = {};

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    // Charger les données depuis le JWT immédiatement pour affichage rapide
    this.loadProfileFromJWT();
    
    // Charger les données complètes immédiatement (pas en arrière-plan)
    this.loadProfile();
  }

  /**
   * Charger les données de base depuis le JWT (affichage immédiat)
   */
  loadProfileFromJWT(): void {
    const userInfo = this.authService.getUserInfo();
    if (!userInfo) {
      this.isLoading = false;
      return;
    }

    // Charger les noms d'entreprises depuis localStorage ou depuis le JWT
    const storedCompanies = localStorage.getItem('userCompanies');
    let companiesData: any[] = [];
    
    if (storedCompanies) {
      try {
        companiesData = JSON.parse(storedCompanies);
      } catch (e) {
        console.error('Erreur parsing stored companies:', e);
      }
    }

    // Mapper les clients avec leurs noms réels
    const clients = (userInfo.clients || []).map((c: any) => {
      const clientId = c.clientId || c.id;
      // Chercher le nom dans les données stockées
      const storedCompany = companiesData.find((comp: any) => comp.id === clientId || comp.clientId === clientId);
      
      return {
        id: clientId,
        nom: storedCompany?.nom || c.nom || `Entreprise ${clientId}`, // Utiliser le nom stocké ou celui du JWT
        role: c.role || 'Utilisateur'
      };
    });

    // Créer un profil basique depuis le JWT pour affichage immédiat
    this.profile = {
      id: userInfo.sub || userInfo.id,
      prenom: '', // Sera rempli par l'API
      nom: '', // Sera rempli par l'API
      email: userInfo.email || '',
      actif: true,
      isSaasAdmin: userInfo.isSaasAdmin || false,
      clients: clients,
      createdAt: '',
      updatedAt: ''
    };

    // Initialiser les formulaires avec les données disponibles
    this.emailForm.email = userInfo.email || '';
    
    this.isAdmin = this.authService.isAdmin();
    this.currentClientId = this.authService.getCurrentClientId();
    this.isLoading = false; // Afficher immédiatement
  }

  loadProfile(): void {
    // Charger immédiatement (pas en arrière-plan)
    const apiUrl = environment.production ? `${environment.apiUrl}/auth/profile` : '/auth/profile';
    this.http.get<UserProfile>(apiUrl).subscribe({
      next: (profile) => {
        console.log('✅ Profil chargé:', profile);
        
        // Stocker les entreprises dans localStorage pour utilisation future
        if (profile.clients && profile.clients.length > 0) {
          localStorage.setItem('userCompanies', JSON.stringify(profile.clients));
          
          // Mettre à jour les noms dans le profil actuel
          this.profile!.clients = profile.clients.map((c: any) => ({
            id: c.id,
            nom: c.nom || `Entreprise ${c.id}`,
            role: c.role || 'Utilisateur'
          }));
        }
        
        // Mettre à jour les autres données
        this.profile!.prenom = profile.prenom;
        this.profile!.nom = profile.nom;
        this.profile!.email = profile.email;
        this.profileForm.prenom = profile.prenom;
        this.profileForm.nom = profile.nom;
        this.emailForm.email = profile.email;
        
        // Vérifier à nouveau si admin après chargement du profil
        this.isAdmin = this.authService.isAdmin();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement du profil:', error);
        this.isLoading = false;
        // Ne pas bloquer l'affichage en cas d'erreur, on garde les données du JWT
      },
    });
  }

  loadCompanyData(clientId: number): void {
    console.log('🔄 Chargement des données de l\'entreprise:', clientId);
    
    // Marquer comme en cours de chargement
    this.isLoadingCompanyData[clientId] = true;
    
    // Ne pas initialiser le formulaire ici, attendre les données
    delete this.companyForms[clientId];
    // Désabonner une éventuelle requête précédente pour ce client
    if (this.companyDataSubscriptions[clientId]) {
      try { this.companyDataSubscriptions[clientId]!.unsubscribe(); } catch (e) { /* noop */ }
      this.companyDataSubscriptions[clientId] = null;
    }

      // ajouter un cache-buster pour éviter les 304 et les réponses mises en cache
      const url = `/clients/${clientId}?t=${Date.now()}`;
      this.companyDataSubscriptions[clientId] = this.http.get<any>(url).subscribe({
      next: (company) => {
        // Toujours arrêter le chargement dès qu'on a une réponse
        this.isLoadingCompanyData[clientId] = false;

        // si le formulaire a été fermé entre temps, ignorer la réponse
        if (!this.showCompanyForm[clientId]) {
          return;
        }
        console.log('✅ Données de l\'entreprise chargées:', company);
        if (company) {
          this.companyForms[clientId] = {
            nom: company.nom || '',
            email: company.email || '',
            siret: company.siret || '',
            raison_sociale: company.raison_sociale || '',
            adresse_ligne1: company.adresse_ligne1 || '',
            adresse_ligne2: company.adresse_ligne2 || '',
            code_postal: company.code_postal || '',
            ville: company.ville || '',
            pays: company.pays || 'France',
            commentaire: company.commentaire || '',
          };
          console.log('✅ Formulaire initialisé avec les données:', this.companyForms[clientId]);
        } else {
          console.warn('⚠️ Aucune donnée retournée pour l\'entreprise:', clientId);
          this.companyForms[clientId] = {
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
          };
        }
        // Forcer la détection de changement Angular
        this.cdr.detectChanges();
        // nettoyer la subscription
        if (this.companyDataSubscriptions[clientId]) {
          try { this.companyDataSubscriptions[clientId]!.unsubscribe(); } catch (e) { }
          this.companyDataSubscriptions[clientId] = null;
        }
      },
      error: (error) => {
        // Arrêter le chargement en cas d'erreur
        this.isLoadingCompanyData[clientId] = false;

        // si le formulaire a été fermé entre temps, ignorer
        if (!this.showCompanyForm[clientId]) {
          return;
        }
        console.error('❌ Erreur lors du chargement des données de l\'entreprise:', error);
        const errorMessage = error?.error?.message || 'Erreur lors du chargement des données de l\'entreprise';
        alert(`${errorMessage}. Veuillez réessayer.`);
        // Initialiser avec des valeurs vides en cas d'erreur
        this.companyForms[clientId] = {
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
        };
        // Forcer la détection de changement Angular
        this.cdr.detectChanges();
        if (this.companyDataSubscriptions[clientId]) {
          try { this.companyDataSubscriptions[clientId]!.unsubscribe(); } catch (e) { }
          this.companyDataSubscriptions[clientId] = null;
        }
      },
    });
  }

  toggleEditProfile(): void {
    this.isEditingProfile = !this.isEditingProfile;
    if (!this.isEditingProfile) {
      // Annuler : restaurer les valeurs originales
      if (this.profile) {
        this.profileForm.prenom = this.profile.prenom;
        this.profileForm.nom = this.profile.nom;
      }
    }
  }

  saveProfile(): void {
    if (!this.profileForm.prenom.trim() || !this.profileForm.nom.trim()) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    this.isSaving = true;
    const apiUrl = environment.production ? `${environment.apiUrl}/auth/profile` : '/auth/profile';
    this.http.put(apiUrl, this.profileForm).subscribe({
      next: (response: any) => {
        alert('Profil mis à jour avec succès');
        this.isEditingProfile = false; // Désactiver le mode édition
        this.loadProfile(); // Recharger le profil
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la mise à jour du profil';
        alert(errorMessage);
        this.isSaving = false;
      },
    });
  }

  toggleEmailForm(): void {
    this.showEmailForm = !this.showEmailForm;
    if (this.showEmailForm && this.profile) {
      this.emailForm.email = this.profile.email;
      this.emailForm.confirmEmail = '';
    }
  }

  saveEmail(): void {
    if (!this.emailForm.email.trim()) {
      alert('Veuillez saisir un email');
      return;
    }

    if (this.emailForm.email !== this.emailForm.confirmEmail) {
      alert('Les emails ne correspondent pas');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.emailForm.email)) {
      alert('Format d\'email invalide');
      return;
    }

    this.isSavingEmail = true;
    const apiUrl = environment.production ? `${environment.apiUrl}/auth/profile/email` : '/auth/profile/email';
    this.http.put(apiUrl, { email: this.emailForm.email }).subscribe({
      next: (response: any) => {
        alert('Email mis à jour avec succès. Veuillez vous reconnecter.');
        this.showEmailForm = false;
        this.loadProfile(); // Recharger le profil
        this.isSavingEmail = false;
        // Optionnel : déconnexion automatique
        // this.authService.logout();
        // this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de l\'email:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la mise à jour de l\'email';
        alert(errorMessage);
        this.isSavingEmail = false;
      },
    });
  }

  togglePasswordForm(): void {
    this.showPasswordForm = !this.showPasswordForm;
    if (this.showPasswordForm) {
      this.passwordForm = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      };
    }
  }

  savePassword(): void {
    if (!this.passwordForm.currentPassword || !this.passwordForm.newPassword || !this.passwordForm.confirmPassword) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    if (this.passwordForm.newPassword.length < 6) {
      alert('Le nouveau mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      alert('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    this.isSavingPassword = true;
    const apiUrl = environment.production ? `${environment.apiUrl}/auth/profile/password` : '/auth/profile/password';
    this.http.put(apiUrl, this.passwordForm).subscribe({
      next: (response: any) => {
        alert('Mot de passe modifié avec succès');
        this.showPasswordForm = false;
        this.passwordForm = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        };
        this.isSavingPassword = false;
      },
      error: (error) => {
        console.error('Erreur lors de la modification du mot de passe:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la modification du mot de passe';
        alert(errorMessage);
        this.isSavingPassword = false;
      },
    });
  }

  toggleCompanyForm(clientId: number): void {
    const isOpening = !this.showCompanyForm[clientId];
    
    // Fermer tous les autres formulaires ouverts
    Object.keys(this.showCompanyForm).forEach(key => {
      const id = parseInt(key);
      if (id !== clientId && this.showCompanyForm[id]) {
        this.showCompanyForm[id] = false;
        delete this.companyForms[id];
        delete this.isLoadingCompanyData[id];
        // désabonner toute requête en cours
        if (this.companyDataSubscriptions[id]) {
          try { this.companyDataSubscriptions[id]!.unsubscribe(); } catch (e) { }
          this.companyDataSubscriptions[id] = null;
        }
      }
    });
    
    // Ouvrir/fermer le formulaire sélectionné
    this.showCompanyForm[clientId] = isOpening;
    
    if (isOpening) {
      // Toujours charger les données quand on ouvre le formulaire
      this.loadCompanyData(clientId);
    } else {
      // Nettoyer le formulaire quand on ferme
      delete this.companyForms[clientId];
      delete this.isLoadingCompanyData[clientId];
    }
  }

  saveCompany(clientId: number): void {
    const form = this.companyForms[clientId];
    if (!form) {
      alert('Erreur: données de l\'entreprise non chargées');
      return;
    }

    if (!form.nom || !form.nom.trim()) {
      alert('Le nom de l\'entreprise est requis');
      return;
    }

    this.isSavingCompany = true;
    this.http.put(`/clients/${clientId}`, form).subscribe({
      next: (response: any) => {
        alert('Informations de l\'entreprise mises à jour avec succès');
        this.showCompanyForm[clientId] = false;
        this.loadProfile(); // Recharger le profil
        this.isSavingCompany = false;
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de l\'entreprise:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la mise à jour de l\'entreprise';
        alert(errorMessage);
        this.isSavingCompany = false;
      },
    });
  }

  onCompanyChange(clientId: number): void {
    this.authService.setCurrentClientId(clientId);
    // Recharger la page pour mettre à jour toutes les données
    window.location.reload();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}

