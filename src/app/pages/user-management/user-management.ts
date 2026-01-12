import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserManagementService, CreateSubUserDto, SubUser } from '../../services/user-management.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.css'],
})
export class UserManagementComponent implements OnInit {
  users: SubUser[] = [];
  isLoading = false;
  isLoadingUsers = false;
  showAddForm = false;
  isSuccess = false;
  companies: any[] = [];
  userCompanies: { [userId: number]: any[] } = {};
  showCompanySelector: { [userId: number]: boolean } = {};
  // Subscriptions pour éviter les réponses stales
  private userCompaniesSubscriptions: { [userId: number]: Subscription | null } = {};

  newUser: CreateSubUserDto = {
    prenom: '',
    nom: '',
    email: '',
    password: '',
    clientIds: [],
  };

  availableCompanies: any[] = [];
  selectedCompanyIds: number[] = [];
  editingUser: SubUser | null = null;
  isAdmin = false;
  editUserForm: any = {
    prenom: '',
    nom: '',
    email: '',
  };
  editSelectedCompanyIds: number[] = [];
  editUserCompanies: any[] = [];

  confirmPassword = '';

  passwordRules = {
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  };

  constructor(
    private userService: UserManagementService,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Initialiser users comme un tableau vide
    this.users = [];
    this.isLoadingUsers = false;
    
    // Vérifier que l'utilisateur est connecté avant de charger
    if (!this.authService.isLoggedIn()) {
      console.error('❌ [COMPOSANT] Utilisateur non connecté, redirection vers login');
      this.router.navigate(['/login']);
      return;
    }
    
    // Vérifier si l'utilisateur est admin
    this.isAdmin = this.authService.isAdmin();
    
    // Charger les entreprises disponibles
    this.loadCompanies();
    
    // Charger les utilisateurs immédiatement
    this.loadUsers();
  }

  loadCompanies(): void {
    this.userService.getMyCompanies().subscribe({
      next: (companies) => {
        // Filtrer pour ne garder que les entreprises où l'utilisateur est admin
        this.availableCompanies = companies.filter((c: any) => c.role === 'Admin');
        // Garder aussi toutes les entreprises pour les autres usages
        this.companies = companies;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des entreprises:', error);
      }
    });
  }

  toggleCompanySelection(companyId: number): void {
    const index = this.selectedCompanyIds.indexOf(companyId);
    if (index > -1) {
      this.selectedCompanyIds.splice(index, 1);
    } else {
      this.selectedCompanyIds.push(companyId);
    }
    this.newUser.clientIds = [...this.selectedCompanyIds];
    // Forcer la détection de changement pour mettre à jour le bouton
    this.cdr.detectChanges();
  }

  isCompanySelected(companyId: number): boolean {
    return this.selectedCompanyIds.includes(companyId);
  }

  /**
   * Éditer un utilisateur
   */
  editUser(user: SubUser): void {
    this.editingUser = user;
    this.editUserForm = {
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
    };
    
    // Charger les entreprises de l'utilisateur
    this.loadUserCompaniesForEdit(user.id);
  }

  /**
   * Charger les entreprises pour tous les utilisateurs
   */
  loadCompaniesForAllUsers(): void {
    // Pour chaque utilisateur, charger ses entreprises (avec cache-buster)
    this.users.forEach(user => {
      const uid = user.id;
      // désabonner éventuelle requête précédente
      if (this.userCompaniesSubscriptions[uid]) {
        try { this.userCompaniesSubscriptions[uid]!.unsubscribe(); } catch (e) { }
        this.userCompaniesSubscriptions[uid] = null;
      }

      const apiUrl = environment.production ? `${environment.apiUrl}/clients/users/${uid}/companies?t=${Date.now()}` : `/clients/users/${uid}/companies?t=${Date.now()}`;
      this.userCompaniesSubscriptions[uid] = this.http.get<any[]>(apiUrl).subscribe({
        next: (companies) => {
          (user as any).companies = Array.isArray(companies) ? companies : [];
          console.log(`✅ Entreprises chargées pour l'utilisateur ${uid}:`, (user as any).companies.length);
        },
        error: (error) => {
          (user as any).companies = [];
          console.log(`⚠️ Impossible de charger les entreprises pour l'utilisateur ${uid}`, error);
        }
      });
    });
  }

  /**
   * Charger les entreprises d'un utilisateur pour l'édition
   */
  loadUserCompaniesForEdit(userId: number): void {
    // désabonner requête éventuelle pour cet utilisateur
    if (this.userCompaniesSubscriptions[userId]) {
      try { this.userCompaniesSubscriptions[userId]!.unsubscribe(); } catch (e) { }
      this.userCompaniesSubscriptions[userId] = null;
    }

    // Essayer d'abord l'endpoint spécifique (avec cache-buster)
    const apiUrl = environment.production ? `${environment.apiUrl}/clients/users/${userId}/companies?t=${Date.now()}` : `/clients/users/${userId}/companies?t=${Date.now()}`;
    console.log('🔄 Chargement des entreprises pour l\'utilisateur', userId, 'via:', apiUrl);
    this.userCompaniesSubscriptions[userId] = this.http.get<any[]>(apiUrl).subscribe({
      next: (companies) => {
        console.log('📦 Réponse reçue pour userId', userId, ':', companies);
        // vérifier que l'utilisateur édité n'a pas changé entre temps
        if (!this.editingUser || this.editingUser.id !== userId) {
          console.log('⚠️ Réponse companies ignorée car editingUser a changé', userId);
          return;
        }
        if (companies && Array.isArray(companies) && companies.length > 0) {
          this.editUserCompanies = companies.map((c: any) => ({
            id: c.id || c.clientId,
            nom: c.nom || c.name || `Entreprise ${c.id || c.clientId}`,
            role: c.role || 'Utilisateur'
          }));
          this.editSelectedCompanyIds = this.editUserCompanies.map((c: any) => c.id).filter((id: any) => id != null);
          console.log('✅ Entreprises chargées via getUserCompanies:', this.editUserCompanies);
          console.log('✅ IDs sélectionnés:', this.editSelectedCompanyIds);
          // Forcer la détection de changement pour cocher les checkboxes
          this.cdr.detectChanges();
        } else {
          console.log('⚠️ Aucune entreprise dans la réponse, utilisation du fallback');
          // Si pas de résultat, essayer de récupérer depuis le profil utilisateur
          this.loadUserCompaniesFromProfile(userId);
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des entreprises:', error);
        console.warn('⚠️ Endpoint getUserCompanies non disponible, utilisation du fallback');
        // Fallback: récupérer depuis le profil utilisateur
        this.loadUserCompaniesFromProfile(userId);
      }
    });
  }

  /**
   * Charger les entreprises d'un utilisateur depuis son profil
   */
  loadUserCompaniesFromProfile(userId: number): void {
    // Essayer d'abord de récupérer depuis les utilisateurs chargés si disponible
    const user = this.users.find(u => u.id === userId);
    if (user && (user as any).companies && (user as any).companies.length > 0) {
      this.editUserCompanies = (user as any).companies;
      this.editSelectedCompanyIds = (user as any).companies.map((c: any) => c.id || c.clientId);
      console.log('✅ Entreprises chargées depuis la liste des utilisateurs:', this.editSelectedCompanyIds);
      // Forcer la détection de changement pour cocher les checkboxes
      this.cdr.detectChanges();
      return;
    }

    // Essayer de charger depuis l'endpoint /clients/my-companies avec un filtre par utilisateur
    // Ou utiliser l'endpoint /clients/users/:userId/companies si disponible
    // Pour l'instant, on va utiliser une approche différente : charger toutes les entreprises
    // et les pré-sélectionner si l'utilisateur y est affilié
    
    // Initialiser avec les entreprises disponibles
    this.editSelectedCompanyIds = [];
    this.editUserCompanies = [];
    
    // Charger les entreprises de l'utilisateur via l'API
    // On va utiliser l'endpoint qui retourne les entreprises d'un utilisateur
    const apiUrl = environment.production ? `${environment.apiUrl}/clients/users/${userId}/companies` : `/clients/users/${userId}/companies`;
    console.log('🔄 loadUserCompaniesFromProfile - Chargement via:', apiUrl);
    this.http.get<any[]>(apiUrl).subscribe({
      next: (companies) => {
        console.log('📦 loadUserCompaniesFromProfile - Réponse:', companies);
        if (companies && Array.isArray(companies) && companies.length > 0) {
          this.editUserCompanies = companies.map((c: any) => ({
            id: c.id || c.clientId,
            nom: c.nom || c.name || `Entreprise ${c.id || c.clientId}`,
            role: c.role || 'Utilisateur'
          }));
          this.editSelectedCompanyIds = this.editUserCompanies.map((c: any) => c.id).filter((id: any) => id != null);
          console.log('✅ Entreprises chargées depuis l\'API:', this.editUserCompanies);
          console.log('✅ IDs sélectionnés:', this.editSelectedCompanyIds);
          // Forcer la détection de changement pour cocher les checkboxes
          this.cdr.detectChanges();
        } else {
          console.log('⚠️ Aucune entreprise trouvée pour cet utilisateur');
        }
      },
      error: (error) => {
        console.error('❌ loadUserCompaniesFromProfile - Erreur:', error);
        console.warn('⚠️ Impossible de charger les entreprises depuis l\'API, utilisation du fallback:', error);
        // Fallback: si l'utilisateur qu'on édite est l'utilisateur connecté, utiliser son profil
        const currentUserInfo = this.authService.getUserInfo();
        if (currentUserInfo && (currentUserInfo.sub === userId || currentUserInfo.id === userId)) {
          const userCompanies = this.authService.getAllClients();
          if (userCompanies && userCompanies.length > 0) {
            this.editUserCompanies = userCompanies.map((c: any) => ({
              id: c.clientId || c.id,
              nom: c.nom || `Entreprise ${c.clientId || c.id}`,
              role: c.role || 'Utilisateur'
            }));
            this.editSelectedCompanyIds = this.editUserCompanies.map((c: any) => c.id);
            console.log('✅ Entreprises chargées depuis le profil connecté:', this.editSelectedCompanyIds);
            // Forcer la détection de changement pour cocher les checkboxes
            this.cdr.detectChanges();
          }
        }
      }
    });
  }

  /**
   * Toggle la sélection d'une entreprise dans le formulaire d'édition
   */
  toggleEditCompanySelection(companyId: number): void {
    const index = this.editSelectedCompanyIds.indexOf(companyId);
    if (index > -1) {
      this.editSelectedCompanyIds.splice(index, 1);
    } else {
      this.editSelectedCompanyIds.push(companyId);
    }
  }

  /**
   * Vérifier si une entreprise est sélectionnée dans le formulaire d'édition
   */
  isEditCompanySelected(companyId: number): boolean {
    return this.editSelectedCompanyIds.includes(companyId);
  }

  /**
   * Annuler l'édition
   */
  cancelEdit(): void {
    this.editingUser = null;
    this.editUserForm = {
      prenom: '',
      nom: '',
      email: '',
    };
    this.editSelectedCompanyIds = [];
    this.editUserCompanies = [];
  }

  /**
   * Sauvegarder les modifications d'un utilisateur
   */
  saveEditUser(): void {
    if (!this.editingUser) return;

    if (!this.editUserForm.prenom.trim() || !this.editUserForm.nom.trim() || !this.editUserForm.email.trim()) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    if (!this.isValidEmail(this.editUserForm.email)) {
      alert('Email invalide');
      return;
    }

    if (this.editSelectedCompanyIds.length === 0) {
      alert('Veuillez sélectionner au moins une entreprise');
      return;
    }

    this.isLoading = true;
    
    // D'abord mettre à jour les informations de l'utilisateur
    this.userService.updateUser(this.editingUser.id, {
      prenom: this.editUserForm.prenom.trim(),
      nom: this.editUserForm.nom.trim(),
      email: this.editUserForm.email.trim(),
    }).subscribe({
      next: (response) => {
        console.log('✅ Utilisateur modifié:', response);
        
        // Ensuite, mettre à jour les affiliations aux entreprises
        this.updateUserCompanyAffiliations();
      },
      error: (error) => {
        console.error('❌ Erreur lors de la modification:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la modification de l\'utilisateur';
        alert(errorMessage);
        this.isLoading = false;
      },
    });
  }

  /**
   * Mettre à jour les affiliations aux entreprises
   */
  updateUserCompanyAffiliations(): void {
    if (!this.editingUser) return;

    // Récupérer les entreprises actuelles de l'utilisateur
    const currentCompanyIds = this.editUserCompanies.map((c: any) => c.id || c.clientId);
    
    // Trouver les entreprises à ajouter
    const companiesToAdd = this.editSelectedCompanyIds.filter(id => !currentCompanyIds.includes(id));
    
    // Trouver les entreprises à retirer
    const companiesToRemove = currentCompanyIds.filter((id: number) => !this.editSelectedCompanyIds.includes(id));

    // Effectuer les opérations en parallèle avec gestion des erreurs 409/404
    const addOperations$ = companiesToAdd.map(companyId =>
      this.userService.addUserToCompany(companyId, this.editingUser!.id, 'Utilisateur').pipe(
        catchError((error: any) => {
          if (error.status === 409) {
            console.log(`✅ Affiliation à l'entreprise ${companyId} existe déjà`);
            return of({ alreadyExists: true });
          }
          // Propager les autres erreurs
          throw error;
        })
      )
    );

    const removeOperations$ = companiesToRemove.map(companyId =>
      this.userService.removeUserFromCompany(companyId, this.editingUser!.id).pipe(
        catchError((error: any) => {
          if (error.status === 404) {
            console.log(`✅ Affiliation à l'entreprise ${companyId} n'existe pas déjà`);
            return of({ alreadyRemoved: true });
          }
          // Propager les autres erreurs
          throw error;
        })
      )
    );

    const allOperations$ = [...addOperations$, ...removeOperations$];

    if (allOperations$.length === 0) {
      // Rien à faire
      this.isLoading = false;
      this.cancelEdit();
      this.loadUsers();
      return;
    }

    forkJoin(allOperations$).subscribe({
      next: () => {
        console.log('✅ Affiliations aux entreprises mises à jour');
        this.isLoading = false;
        this.cancelEdit();
        this.loadUsers();
      },
      error: (error) => {
        console.error('❌ Erreur lors de la mise à jour des affiliations:', error);
        alert('Utilisateur modifié mais erreur lors de la mise à jour des entreprises');
        this.isLoading = false;
        this.cancelEdit();
        this.loadUsers();
      }
    });
  }

  /**
   * Charger la liste des utilisateurs
   */
  loadUsers(): void {
    // Ne pas recharger si déjà en cours de chargement
    if (this.isLoadingUsers) {
      console.log('⚠️ Chargement déjà en cours, ignoré');
      return;
    }

    console.log('🔄 [COMPOSANT] Début du chargement des utilisateurs...');
    this.isLoadingUsers = true;
    this.users = []; // Réinitialiser avant le chargement
    
    // Timeout de sécurité : arrêter le chargement après 15 secondes
    const timeoutId = setTimeout(() => {
      if (this.isLoadingUsers) {
        console.error('❌ [COMPOSANT] Timeout: la requête a pris plus de 15 secondes');
        this.isLoadingUsers = false;
        this.users = [];
        alert('La requête a pris trop de temps. Veuillez vérifier votre connexion et réessayer.');
      }
    }, 15000);
    
    this.userService.getUsers().subscribe({
      next: (users) => {
        clearTimeout(timeoutId); // Annuler le timeout
        console.log('✅ [COMPOSANT] Réponse reçue du serveur:', users);
        console.log('✅ [COMPOSANT] Type de la réponse:', typeof users);
        console.log('✅ [COMPOSANT] Est un tableau?', Array.isArray(users));
        console.log('✅ [COMPOSANT] Longueur:', users?.length);
        
        // S'assurer que users est un tableau
        if (Array.isArray(users)) {
          this.users = users;
          console.log('✅ [COMPOSANT] Utilisateurs chargés:', this.users.length, 'utilisateur(s)');
          console.log('✅ [COMPOSANT] Contenu de this.users:', JSON.stringify(this.users, null, 2));
          
          // Charger les entreprises pour chaque utilisateur
          this.loadCompaniesForAllUsers();
          
          console.log('✅ [COMPOSANT] isLoadingUsers sera mis à false');
        } else {
          console.warn('⚠️ [COMPOSANT] La réponse n\'est pas un tableau:', users);
          console.warn('⚠️ [COMPOSANT] Type:', typeof users);
          this.users = [];
        }
        this.isLoadingUsers = false;
        console.log('✅ [COMPOSANT] isLoadingUsers =', this.isLoadingUsers);
        console.log('✅ [COMPOSANT] users.length =', this.users?.length);
        // Forcer la détection de changement
        this.cdr.detectChanges();
        console.log('✅ [COMPOSANT] Détection de changement forcée');
      },
      error: (error) => {
        clearTimeout(timeoutId); // Annuler le timeout
        console.error('❌ [COMPOSANT] Erreur complète:', error);
        console.error('❌ [COMPOSANT] Status:', error?.status);
        console.error('❌ [COMPOSANT] Message:', error?.error?.message || error?.message);
        console.error('❌ [COMPOSANT] Error name:', error?.name);
        
        // TOUJOURS arrêter le chargement, même en cas d'erreur
        this.isLoadingUsers = false;
        this.users = []; // Réinitialiser la liste en cas d'erreur
        
        // Afficher un message d'erreur plus détaillé
        let errorMessage = 'Erreur lors du chargement des utilisateurs';
        const errorName = (error as any)?.name;
        const errorMsg = (error as any)?.message || '';
        if (errorName === 'TimeoutError' || errorMsg.includes('timeout') || errorMsg.includes('trop de temps')) {
          errorMessage = 'La requête a pris trop de temps. Veuillez réessayer.';
        } else if ((error as any)?.status === 401) {
          errorMessage = 'Vous n\'êtes pas authentifié. Veuillez vous reconnecter.';
        } else if ((error as any)?.status === 500) {
          errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
        } else if ((error as any)?.error?.message) {
          errorMessage = (error as any).error.message;
        } else if (errorMsg) {
          errorMessage = errorMsg;
        }
        
        console.error('❌ [COMPOSANT] Message d\'erreur:', errorMessage);
        alert(errorMessage);
      },
    });
  }

  /**
   * Afficher/masquer le formulaire d'ajout
   */
  toggleAddForm(): void {
    if (this.showAddForm) {
      // Si on ferme le formulaire
      this.showAddForm = false;
      this.resetForm();
      // Recharger la liste quand on ferme le formulaire
      this.loadUsers();
    } else {
      // Si on ouvre le formulaire
      this.showAddForm = true;
    }
  }

  /**
   * Vérifier les règles du mot de passe
   */
  checkPassword(): void {
    const pwd = this.newUser.password;
    this.passwordRules.length = pwd.length >= 8;
    this.passwordRules.uppercase = /[A-Z]/.test(pwd);
    this.passwordRules.lowercase = /[a-z]/.test(pwd);
    this.passwordRules.number = /[0-9]/.test(pwd);
    this.passwordRules.special = /[^A-Za-z0-9]/.test(pwd);
  }

  /**
   * Vérifier si le mot de passe est valide
   */
  isPasswordValid(): boolean {
    return Object.values(this.passwordRules).every((v) => v);
  }

  /**
   * Vérifier si l'email est valide
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Vérifier si le formulaire est valide
   */
  isFormValid(): boolean {
    return (
      this.newUser.prenom.trim().length >= 2 &&
      this.newUser.nom.trim().length >= 2 &&
      this.isValidEmail(this.newUser.email) &&
      this.isPasswordValid() &&
      this.newUser.password === this.confirmPassword &&
      this.selectedCompanyIds.length > 0
    );
  }

  /**
   * Soumettre le formulaire de création
   */
  submitUser(event?: Event): void {
    // Empêcher le comportement par défaut du formulaire
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (!this.isFormValid()) {
      alert('Veuillez remplir tous les champs correctement');
      return;
    }

    // Empêcher la double soumission
    if (this.isLoading) {
      console.warn('⚠️ Soumission déjà en cours, ignorée');
      return;
    }

    console.log('🔄 Début de la création de l\'utilisateur...');
    this.isLoading = true;
    this.isSuccess = false;

    this.userService.createUser(this.newUser).subscribe({
      next: (response) => {
        console.log('✅ [COMPOSANT] Utilisateur créé avec succès:', response);
        
        // Arrêter le loading immédiatement
        this.isLoading = false;
        this.isSuccess = false;
        
        // Réinitialiser le formulaire
        this.resetForm();
        
        // Fermer le formulaire
        this.showAddForm = false;

        // Recharger immédiatement la liste des utilisateurs
        console.log('🔄 [COMPOSANT] Rechargement de la liste après création...');
        this.loadUsers();
      },
      error: (error) => {
        console.error('❌ [COMPOSANT] Erreur lors de la création:', error);
        console.error('❌ [COMPOSANT] Status:', error?.status);
        console.error('❌ [COMPOSANT] Message:', error?.error?.message || error?.message);
        
        // TOUJOURS arrêter le loading, même en cas d'erreur
        this.isLoading = false;
        this.isSuccess = false;
        
        const errorMessage = error?.error?.message || error?.message || 'Erreur lors de la création de l\'utilisateur';
        alert(errorMessage);
      },
    });
  }

  /**
   * Supprimer un utilisateur
   */
  deleteUser(user: SubUser): void {
    if (user.role === 'Admin') {
      alert('Impossible de supprimer un administrateur');
      return;
    }

    const confirmDelete = confirm(
      `Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.prenom} ${user.nom} ?`
    );

    if (!confirmDelete) return;

    this.userService.deleteUser(user.id).subscribe({
      next: (response) => {
        console.log('✅ Utilisateur supprimé:', response);
        this.loadUsers(); // Recharger la liste
      },
      error: (error) => {
        console.error('❌ Erreur lors de la suppression:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de la suppression';
        alert(errorMessage);
      },
    });
  }

  /**
   * Réinitialiser le formulaire
   */
  resetForm(): void {
    this.newUser = {
      prenom: '',
      nom: '',
      email: '',
      password: '',
      clientIds: [],
    };
    this.selectedCompanyIds = [];
    this.confirmPassword = '';
    this.passwordRules = {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    };
  }

  /**
   * Fermer le modal
   */
  closeModal(): void {
    this.showAddForm = false;
    this.resetForm();
    // Recharger la liste quand on ferme le modal
    this.loadUsers();
  }

  /**
   * Retourner au dashboard
   */
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Ajouter un utilisateur à une entreprise
   */
  addUserToCompany(userId: number, companyId: number): void {
    this.userService.addUserToCompany(companyId, userId, 'Utilisateur').subscribe({
      next: (response) => {
        console.log('✅ Utilisateur ajouté à l\'entreprise:', response);
        // Mise à jour optimiste locale : ajouter l'entreprise à l'utilisateur si possible
        const user = this.users.find(u => u.id === userId);
        if (user) {
          const companyFromList = this.companies.find(c => (c.id || c.clientId) === companyId) || this.availableCompanies.find(c => (c.id || c.clientId) === companyId);
          const companyObj = companyFromList ? { id: companyFromList.id || companyFromList.clientId, nom: companyFromList.nom || companyFromList.raison_sociale, role: companyFromList.role || 'Utilisateur' } : { id: companyId, nom: `Entreprise ${companyId}`, role: 'Utilisateur' };
          (user as any).companies = (user as any).companies || [];
          // éviter les doublons
          if (!(user as any).companies.some((c: any) => (c.id || c.clientId) === companyObj.id)) {
            (user as any).companies.push(companyObj);
          }
        }
        this.cdr.detectChanges();
        // Recharger la liste pour synchroniser côté serveur
        this.loadUsers();
      },
      error: (error) => {
        console.error('❌ Erreur lors de l\'ajout:', error);
        const errorMessage = error?.error?.message || 'Erreur lors de l\'ajout de l\'utilisateur à l\'entreprise';
        alert(errorMessage);
      }
    });
  }

  /**
   * Retirer un utilisateur d'une entreprise
   */
  removeUserFromCompany(userId: number, companyId: number): void {
    const confirmRemove = confirm('Êtes-vous sûr de vouloir retirer cet utilisateur de cette entreprise ?');
    if (!confirmRemove) return;

    this.userService.removeUserFromCompany(companyId, userId).subscribe({
      next: (response) => {
        console.log('✅ Utilisateur retiré de l\'entreprise:', response);
        // Mise à jour locale : retirer l'entreprise de l'utilisateur
        const user = this.users.find(u => u.id === userId);
        if (user && (user as any).companies) {
          (user as any).companies = (user as any).companies.filter((c: any) => (c.id || c.clientId) !== companyId);
        }
        this.cdr.detectChanges();
        this.loadUsers(); // Recharger pour synchroniser
      },
      error: (error) => {
        console.error('❌ Erreur lors du retrait:', error);
        const errorMessage = error?.error?.message || 'Erreur lors du retrait de l\'utilisateur de l\'entreprise';
        alert(errorMessage);
      }
    });
  }

  /**
   * Toggle l'affichage du sélecteur d'entreprise pour un utilisateur
   */
  toggleCompanySelector(userId: number): void {
    this.showCompanySelector[userId] = !this.showCompanySelector[userId];
  }

  /**
   * Vérifier si un utilisateur est déjà affilié à une entreprise
   */
  isUserInCompany(userId: number, companyId: number): boolean {
    const user = this.users.find(u => u.id === userId);
    if (!user) return false;
    const comps = (user as any).companies || [];
    return comps.some((c: any) => (c.id || c.clientId) === companyId);
  }
}