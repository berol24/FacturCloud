import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ClientService, ClientCreateDto } from '../../services/client.service';

@Component({
  selector: 'app-create-client',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create-client.html',
  styleUrls: ['./create-client.css'],
})
export class CreateClient {
  currentStep = 1;
  totalSteps = 3;

  client = {
    prenom: '',
    nom: '',
    nomClient: '',
    email: '', // email du user
    emailClient: '', // email du client (entreprise)
    password: '',
    confirmPassword: '',
    siret: '',
    raisonSociale: '',
    adresseLigne1: '',
    adresseLigne2: '',
    codePostal: '',
    ville: '',
    pays: 'France',
    commentaire: '',
    iban: '', // IBAN du client
    bic: '', // BIC du client
  };

  passwordRules = {
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  };

  isLoading = false;
  isSuccess = false;

  constructor(private clientService: ClientService, private router: Router) {}

  checkPassword() {
    const pwd = this.client.password;

    this.passwordRules.length = pwd.length >= 8;
    this.passwordRules.uppercase = /[A-Z]/.test(pwd);
    this.passwordRules.lowercase = /[a-z]/.test(pwd);
    this.passwordRules.number = /[0-9]/.test(pwd);
    this.passwordRules.special = /[^A-Za-z0-9]/.test(pwd);
  }

  isPasswordValid(): boolean {
    return Object.values(this.passwordRules).every((v) => v);
  }

  validateSiret(): boolean {
    if (!this.client.siret) return false;
    const siretClean = this.client.siret.replace(/\s/g, '');
    return /^\d{14}$/.test(siretClean);
  }

  formatSiret() {
    let value = this.client.siret.replace(/\s/g, '');
    if (value.length > 14) value = value.substring(0, 14);

    if (value.length > 9) {
      this.client.siret =
        value.substring(0, 3) +
        ' ' +
        value.substring(3, 6) +
        ' ' +
        value.substring(6, 9) +
        ' ' +
        value.substring(9);
    } else if (value.length > 6) {
      this.client.siret =
        value.substring(0, 3) + ' ' + value.substring(3, 6) + ' ' + value.substring(6);
    } else if (value.length > 3) {
      this.client.siret = value.substring(0, 3) + ' ' + value.substring(3);
    } else {
      this.client.siret = value;
    }
  }

  validateCodePostal(): boolean {
    if (!this.client.codePostal) return false;
    return /^\d{5}$/.test(this.client.codePostal);
  }

  // Validation pour chaque étape
  canGoToNextStep(): boolean {
    switch (this.currentStep) {
      case 1:
        // Étape 1: Informations personnelles (User)
        return (
          this.client.prenom.trim().length >= 2 &&
          this.client.nom.trim().length >= 2 &&
          this.isValidEmail(this.client.email) &&
          this.isPasswordValid() &&
          this.client.password === this.client.confirmPassword
        );
      case 2:
        // Étape 2: Informations entreprise (Client)
        return (
          this.client.nomClient.trim().length >= 3 &&
          this.validateSiret() &&
          this.client.raisonSociale.trim().length > 0
        );
      case 3:
        // Étape 3: Adresse
        return (
          this.client.adresseLigne1.trim().length > 0 &&
          this.validateCodePostal() &&
          this.client.ville.trim().length > 0 &&
          this.client.pays.trim().length > 0
        );
      default:
        return false;
    }
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  nextStep() {
    if (this.canGoToNextStep() && this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  getProgressPercentage(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }

  submit() {
    if (!this.canGoToNextStep()) {
      return;
    }

    this.isLoading = true;

    const payload: ClientCreateDto = {
      // User
      prenom: this.client.prenom,
      nom: this.client.nom,
      email: this.client.email,
      password: this.client.password,

      // Client
      nomClient: this.client.nomClient,
      emailClient: this.client.emailClient || undefined,
      editeur_facture: true,

      siret: this.client.siret.replace(/\s/g, ''),
      raison_sociale: this.client.raisonSociale,
      adresse_ligne1: this.client.adresseLigne1,
      adresse_ligne2: this.client.adresseLigne2 || null,
      code_postal: this.client.codePostal,
      ville: this.client.ville,
      pays: this.client.pays,
      commentaire: this.client.commentaire || null,
      iban: this.client.iban || null,
      bic: this.client.bic || null,
    };

    this.clientService.createClient(payload).subscribe({
      next: (res) => {
        console.log('Client créé', res);
        this.isLoading = false;
        this.isSuccess = true;

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        console.error('Erreur lors de la création', err);
        this.isLoading = false;
        alert(err.error?.message || 'Erreur lors de la création du compte');
      },
    });
  }
}
