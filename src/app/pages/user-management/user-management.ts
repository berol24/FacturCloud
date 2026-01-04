import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserManagementService, CreateSubUserDto, SubUser } from '../../services/user-management.service';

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
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  /**
   * Charger la liste des utilisateurs
   */
  loadUsers(): void {
    this.isLoadingUsers = true;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoadingUsers = false;
        console.log('✅ Utilisateurs chargés:', users);
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des utilisateurs:', error);
        this.isLoadingUsers = false;
        alert('Erreur lors du chargement des utilisateurs');
      },
    });
  }

  /**
   * Afficher/masquer le formulaire d'ajout
   */
  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.resetForm();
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
  submitUser(): void {
    if (!this.isFormValid()) {
      alert('Veuillez remplir tous les champs correctement');
      return;
    }

    this.isLoading = true;

    this.userService.createUser(this.newUser).subscribe({
      next: (response) => {
        console.log('✅ Utilisateur créé:', response);
        this.isLoading = false;
        this.isSuccess = true;

        setTimeout(() => {
          this.isSuccess = false;
          this.showAddForm = false;
          this.resetForm();
          this.loadUsers(); // Recharger la liste
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Erreur lors de la création:', error);
        this.isLoading = false;
        const errorMessage = error?.error?.message || 'Erreur lors de la création de l\'utilisateur';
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
  }

  /**
   * Retourner au dashboard
   */
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}