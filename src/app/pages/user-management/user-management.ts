import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserManagementService, CreateSubUserDto, SubUser } from '../../services/user-management.service';
import { AuthService } from '../../services/auth.service';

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

  newUser: CreateSubUserDto = {
    prenom: '',
    nom: '',
    email: '',
    password: '',
  };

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
    private cdr: ChangeDetectorRef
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
    
    // Charger les utilisateurs immédiatement
    this.loadUsers();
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
      this.newUser.password === this.confirmPassword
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
    };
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
}