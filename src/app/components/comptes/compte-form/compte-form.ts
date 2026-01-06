import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComptesService } from '../../../services/comptes.service';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { ModalService } from '../../../services/modal.service';
import { ModalComponent } from '../../modal/modal.component';

@Component({
  selector: 'app-compte-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './compte-form.html',
  styleUrl: './compte-form.css',
})
export class CompteFormComponent implements OnInit {
  compteForm: FormGroup;
  loading = false;
  error: string | null = null;
  isEditMode = false;
  compteId: number | null = null;
  validatingSiret = false;
  siretValid = false;
  siretError: string | null = null;

  modalState = { isOpen: false, options: null as any };

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private comptesService: ComptesService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private location: Location,
    private authService: AuthService,
    public modalService: ModalService
  ) {
    this.modalService.modal$.subscribe(state => {
      this.modalState = state;
      this.cdr.detectChanges();
    });
    this.compteForm = this.fb.group({
      destinataire_facture: ['', Validators.required],
      siret: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
      raison_sociale: ['', Validators.required],
      adresse_ligne1: ['', Validators.required],
      adresse_ligne2: [''],
      code_postal: ['', Validators.required],
      ville: ['', Validators.required],
      pays: ['France', Validators.required],
      telephone: [''],
      commentaire: [''],
      actif: [true]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.compteId = +id;
      this.loadCompte(this.compteId);
    }

    // Pour un projet d'école : validation simple sans appel API
    this.compteForm.get('siret')?.valueChanges.subscribe((siret: string) => {
      if (siret && /^\d{14}$/.test(siret)) {
        this.siretValid = true;
        this.siretError = null;
      } else {
        this.siretValid = false;
        this.siretError = null;
      }
    });
  }

  loadCompte(id: number) {
    this.loading = true;
    this.comptesService.getCompteById(id).subscribe({
      next: (compte: any) => {
        this.compteForm.patchValue({
          destinataire_facture: compte.destinataire_facture || compte.raisonSociale,
          siret: compte.numeroSiret || compte.siret,
          raison_sociale: compte.raisonSociale || compte.raison_sociale,
          adresse_ligne1: compte.adresse?.split(',')[0] || compte.adresse_ligne1,
          adresse_ligne2: compte.adresse_ligne2 || '',
          code_postal: compte.codePostal || compte.code_postal,
          ville: compte.ville,
          pays: compte.pays,
          telephone: compte.telephone,
          commentaire: compte.commentaire || '',
          actif: compte.actif
        });
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement du compte';
        console.error('Error loading compte:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  validateSiret(siret: string) {
    // Pour un projet d'école : validation simple sans API externe
    if (/^\d{14}$/.test(siret)) {
      this.siretValid = true;
      this.siretError = null;
    } else {
      this.siretValid = false;
      this.siretError = '14 chiffres requis';
    }
    this.cdr.detectChanges();
  }

  onSubmit() {
    if (this.compteForm.invalid) {
      Object.keys(this.compteForm.controls).forEach(key => {
        this.compteForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;

    // Récupérer le clientId de l'utilisateur connecté
    let finalClientId: number | null = this.authService.getFirstClientId();
    if (!finalClientId) {
      // Si pas de clientId, essayer getClientId() en fallback
      finalClientId = this.authService.getClientId();
      if (finalClientId) {
        console.log('[CompteForm] ClientId récupéré via getClientId():', finalClientId);
      }
    } else {
      console.log('[CompteForm] ClientId récupéré via getFirstClientId():', finalClientId);
    }
    
    if (!finalClientId) {
      this.error = 'Impossible de déterminer votre client. Veuillez vous reconnecter.';
      this.loading = false;
      this.cdr.detectChanges();
      this.modalService.error('Erreur', this.error);
      return;
    }

    // Préparer les données en s'assurant que clientId est un nombre et que les champs optionnels sont null si vides
    const formData: any = {
      clientId: Number(finalClientId), // Utiliser le clientId de l'utilisateur connecté
      destinataire_facture: String(this.compteForm.value.destinataire_facture || '').trim(),
      siret: String(this.compteForm.value.siret || '').trim(),
      raison_sociale: String(this.compteForm.value.raison_sociale || '').trim(),
      adresse_ligne1: String(this.compteForm.value.adresse_ligne1 || '').trim(),
      code_postal: String(this.compteForm.value.code_postal || '').trim(),
      ville: String(this.compteForm.value.ville || '').trim(),
      pays: String(this.compteForm.value.pays || 'France').trim(),
      actif: this.compteForm.value.actif !== undefined ? Boolean(this.compteForm.value.actif) : true
    };

    // Champs optionnels : null si vides, sinon la valeur
    if (this.compteForm.value.adresse_ligne2 && this.compteForm.value.adresse_ligne2.trim()) {
      formData.adresse_ligne2 = this.compteForm.value.adresse_ligne2.trim();
    } else {
      formData.adresse_ligne2 = null;
    }

    if (this.compteForm.value.telephone && this.compteForm.value.telephone.trim()) {
      formData.telephone = this.compteForm.value.telephone.trim();
    } else {
      formData.telephone = null;
    }

    if (this.compteForm.value.commentaire && this.compteForm.value.commentaire.trim()) {
      formData.commentaire = this.compteForm.value.commentaire.trim();
    } else {
      formData.commentaire = null;
    }

    console.log('[CompteForm] Données à envoyer:', JSON.stringify(formData, null, 2));
    console.log('[CompteForm] Formulaire valide?', this.compteForm.valid);
    console.log('[CompteForm] Erreurs formulaire:', this.getFormErrors());
    console.log('[CompteForm] Type de clientId:', typeof formData.clientId);

    const request = this.isEditMode
      ? this.comptesService.updateCompte(this.compteId!, formData)
      : this.comptesService.createCompte(formData);

    request.subscribe({
      next: () => {
        this.modalService.success('Succès', this.isEditMode ? 'Compte modifié avec succès' : 'Compte créé avec succès');
        setTimeout(() => {
          this.router.navigate(['/comptes']);
        }, 1000);
      },
      error: (err: any) => {
        console.error('Error saving compte:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        console.error('Error error:', err.error);
        
        // Extraire le message d'erreur du backend
        let errorMessage = `Erreur lors de ${this.isEditMode ? 'la modification' : 'la création'} du compte`;
        
        if (err.error) {
          if (err.error.message) {
            errorMessage = err.error.message;
          } else if (Array.isArray(err.error.message)) {
            // Erreurs de validation NestJS
            errorMessage = err.error.message.join(', ');
          } else if (typeof err.error === 'string') {
            errorMessage = err.error;
          } else if (err.error.error) {
            errorMessage = err.error.error;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        this.error = errorMessage;
        this.loading = false;
        this.cdr.detectChanges();
        
        // Afficher aussi une alerte pour l'utilisateur
        this.modalService.error('Erreur', errorMessage);
      },
    });
  }

  goBack() {
    this.location.back();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.compteForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.compteForm.get(fieldName);
    if (field?.hasError('required')) {
      return 'Ce champ est requis';
    }
    if (field?.hasError('pattern')) {
      return 'Format invalide';
    }
    return '';
  }

  getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.compteForm.controls).forEach(key => {
      const control = this.compteForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }
}
