import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComptesService } from '../../../services/comptes.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-compte-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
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

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private comptesService: ComptesService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) {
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

    const formData = {
      ...this.compteForm.value,
      clientId: 1 // Mode test - utiliser le client 1
    };

    const request = this.isEditMode
      ? this.comptesService.updateCompte(this.compteId!, formData)
      : this.comptesService.createCompte(formData);

    request.subscribe({
      next: () => {
        alert(this.isEditMode ? 'Compte modifié avec succès' : 'Compte créé avec succès');
        this.router.navigate(['/comptes']);
      },
      error: (err: any) => {
        this.error = `Erreur lors de ${this.isEditMode ? 'la modification' : 'la création'} du compte`;
        console.error('Error saving compte:', err);
        this.loading = false;
        this.cdr.detectChanges();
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
}
