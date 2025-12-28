import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { InvoiceService } from './invoice.service';
import { SiretService } from './siret.service';

@Component({
  selector: 'customer-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="step-container">
      <div class="step-header">
        <h2>Informations client</h2>
        <p class="step-description">Saisissez les informations du client pour cette facture</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onNext()" class="customer-form">
        <!-- Section Émetteur -->
        <div class="section-header">
          <h3>Émetteur (Votre entreprise)</h3>
        </div>

        <div class="form-group">
          <label for="name">
            Nom / Raison sociale <span class="required">*</span>
          </label>
          <input
            id="name"
            formControlName="name"
            placeholder="Ex: Entreprise ABC"
            [class.error]="form.get('name')?.invalid && form.get('name')?.touched"
          />
          <span class="error-message" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
            Le nom du client est requis
          </span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="client_siret">SIRET Émetteur</label>
            <input
              id="client_siret"
              formControlName="client_siret"
              (blur)="onClientSiretBlur()"
              (input)="onClientSiretChange()"
              placeholder="12345678901234"
              maxlength="14"
            />
            <span class="hint">Saisissez le SIRET pour auto-remplir les informations</span>
            <div class="lookup-message" *ngIf="clientSiretMessage" [class.success]="clientSiretMessage.includes('✅')" [class.error]="clientSiretMessage.includes('⚠️')">
              {{ clientSiretMessage }}
            </div>
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              formControlName="email"
              type="email"
              placeholder="contact@entreprise.fr"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="client_raison_sociale">Raison sociale</label>
          <input
            id="client_raison_sociale"
            formControlName="client_raison_sociale"
            placeholder="Raison sociale"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="client_adresse_ligne1">Adresse ligne 1</label>
            <input
              id="client_adresse_ligne1"
              formControlName="client_adresse_ligne1"
              placeholder="Numéro et nom de rue"
            />
          </div>
          <div class="form-group">
            <label for="client_adresse_ligne2">Adresse ligne 2 (optionnel)</label>
            <input
              id="client_adresse_ligne2"
              formControlName="client_adresse_ligne2"
              placeholder="Complément d'adresse"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="client_code_postal">Code postal</label>
            <input
              id="client_code_postal"
              formControlName="client_code_postal"
              placeholder="75001"
            />
          </div>
          <div class="form-group">
            <label for="client_ville">Ville</label>
            <input
              id="client_ville"
              formControlName="client_ville"
              placeholder="Paris"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="client_pays">Pays</label>
          <input
            id="client_pays"
            formControlName="client_pays"
            placeholder="France"
          />
        </div>

        <!-- Section Destinataire -->
        <div class="section-header" style="margin-top: 32px;">
          <h3>Destinataire (Client facturé)</h3>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="siret">SIRET Destinataire</label>
            <input
              id="siret"
              formControlName="siret"
              (blur)="onSiretBlur()"
              (input)="onCompteSiretChange()"
              placeholder="12345678901234"
              maxlength="14"
            />
            <span class="hint">Saisissez le SIRET pour auto-remplir ou rechercher un compte existant</span>
            <div class="lookup-message" *ngIf="lookupMessage" [class.success]="lookupMessage.includes('✅')" [class.error]="lookupMessage.includes('⚠️')">
              {{ lookupMessage }}
            </div>
          </div>
        </div>

        <div class="form-group">
          <label for="address">Adresse (si pas de compte trouvé)</label>
          <textarea
            id="address"
            formControlName="address"
            placeholder="Rue, Code postal, Ville"
            rows="3"
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="destinataire_facture">Destinataire</label>
            <input id="destinataire_facture" formControlName="destinataire_facture" />
          </div>
          <div class="form-group">
            <label for="raison_sociale">Raison sociale</label>
            <input id="raison_sociale" formControlName="raison_sociale" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="adresse_ligne1">Adresse ligne 1</label>
            <input id="adresse_ligne1" formControlName="adresse_ligne1" />
          </div>
          <div class="form-group">
            <label for="adresse_ligne2">Adresse ligne 2</label>
            <input id="adresse_ligne2" formControlName="adresse_ligne2" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="code_postal">Code postal</label>
            <input id="code_postal" formControlName="code_postal" />
          </div>
          <div class="form-group">
            <label for="ville">Ville</label>
            <input id="ville" formControlName="ville" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="pays">Pays</label>
            <input id="pays" formControlName="pays" />
          </div>
          <div class="form-group">
            <label for="commentaire">Commentaire</label>
            <input id="commentaire" formControlName="commentaire" />
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" [disabled]="form.invalid" class="btn-primary">
            Continuer vers les produits
            <span class="arrow">→</span>
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .step-container {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .step-header {
      margin-bottom: 32px;
    }

    .step-header h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--accent);
    }

    .step-description {
      margin: 0;
      color: var(--muted);
      font-size: 14px;
    }

    .customer-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }

    .section-header {
      margin: 24px 0 16px 0;
      padding-bottom: 12px;
      border-bottom: 2px solid var(--border);
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--accent);
    }

    .form-group label {
      display: flex;
      align-items: center;
      gap: 4px;
      font-weight: 500;
      font-size: 14px;
    }

    .required {
      color: var(--danger);
    }

    .hint {
      font-size: 12px;
      color: var(--muted);
      font-style: italic;
    }

    .lookup-message {
      font-size: 12px;
      margin-top: 6px;
      padding: 8px 12px;
      border-radius: 4px;
      font-style: normal;
    }

    .lookup-message.success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .lookup-message.error {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .error-message {
      font-size: 12px;
      color: var(--danger);
    }

    input.error, textarea.error {
      border-color: var(--danger);
    }

    textarea {
      resize: vertical;
      min-height: 80px;
      font-family: inherit;
    }

    .form-actions {
      margin-top: 8px;
      display: flex;
      justify-content: flex-end;
    }

    .btn-primary {
      min-width: 200px;
    }

    .arrow {
      font-size: 18px;
      margin-left: 4px;
    }

    @media (min-width: 768px) {
      .form-row {
        grid-template-columns: 1fr 1fr;
      }
    }
  `]
})
export class CustomerStepComponent implements OnInit {
  @Output() nextStep = new EventEmitter<void>();

  form: FormGroup;
  lookupMessage = '';
  clientSiretMessage = '';
  prefilling = false;

  constructor(
    private fb: FormBuilder, 
    private svc: InvoiceService,
    private siretService: SiretService
  ) {
    this.form = this.fb.group({
      clientId: [null],
      // Émetteur (Client)
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.email]],
      client_siret: [''],
      client_raison_sociale: [''],
      client_adresse_ligne1: [''],
      client_adresse_ligne2: [''],
      client_code_postal: [''],
      client_ville: [''],
      client_pays: ['France'],
      // Destinataire (Compte)
      siret: [''],
      destinataire_facture: [''],
      raison_sociale: [''],
      adresse_ligne1: [''],
      adresse_ligne2: [''],
      code_postal: [''],
      ville: [''],
      pays: ['France'],
      commentaire: [''],
      compteId: [null],
      // Ancien champ pour compatibilité
      address: ['']
    });
  }

  ngOnInit() {
    // Load existing customer data if available
    const currentInvoice = this.svc.invoice();
    if (currentInvoice.customer?.name) {
      this.form.patchValue({
        name: currentInvoice.customer.name,
        email: currentInvoice.customer.email || '',
        address: currentInvoice.customer.address || '',
        clientId: currentInvoice.customer.clientId || null,
        // Émetteur
        client_siret: currentInvoice.customer.siret || '',
        client_raison_sociale: currentInvoice.customer.raison_sociale || '',
        client_adresse_ligne1: currentInvoice.customer.adresse_ligne1 || '',
        client_adresse_ligne2: currentInvoice.customer.adresse_ligne2 || '',
        client_code_postal: currentInvoice.customer.code_postal || '',
        client_ville: currentInvoice.customer.ville || '',
        client_pays: currentInvoice.customer.pays || 'France',
        // Destinataire
        siret: currentInvoice.customer.compte_siret || '',
        destinataire_facture: currentInvoice.customer.destinataire_facture || '',
        raison_sociale: currentInvoice.customer.compte_raison_sociale || '',
        adresse_ligne1: currentInvoice.customer.compte_adresse_ligne1 || '',
        adresse_ligne2: currentInvoice.customer.compte_adresse_ligne2 || '',
        code_postal: currentInvoice.customer.compte_code_postal || '',
        ville: currentInvoice.customer.compte_ville || '',
        pays: currentInvoice.customer.compte_pays || 'France',
        commentaire: (currentInvoice.customer as any).commentaire || '',
        compteId: (currentInvoice.customer as any).compteId || null
      });
    }

    // Mettre à jour le preview en temps réel lors des changements
    this.form.valueChanges.subscribe(() => {
      this.updatePreview();
    });
  }

  onClientSiretChange() {
    const siret = this.form.get('client_siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(siret);
    this.form.patchValue({ client_siret: cleaned });
  }

  async onClientSiretBlur() {
    const siret = this.form.get('client_siret')?.value;
    if (!siret) {
      this.clientSiretMessage = '';
      return;
    }
    
    const cleanedSiret = this.siretService.cleanSiret(siret);
    if (!this.siretService.isValidSiret(cleanedSiret)) {
      this.clientSiretMessage = '⚠️ SIRET invalide (doit contenir 14 chiffres)';
      return;
    }

    this.clientSiretMessage = '🔍 Recherche en cours...';
    
    try {
      const data = await this.siretService.searchBySiret(cleanedSiret).toPromise();
      if (data) {
        this.form.patchValue({
          client_raison_sociale: data.raison_sociale || this.form.get('client_raison_sociale')?.value,
          client_adresse_ligne1: data.adresse_ligne1 || this.form.get('client_adresse_ligne1')?.value,
          client_adresse_ligne2: data.adresse_ligne2 || this.form.get('client_adresse_ligne2')?.value,
          client_code_postal: data.code_postal || this.form.get('client_code_postal')?.value,
          client_ville: data.ville || this.form.get('client_ville')?.value,
          client_pays: data.pays || this.form.get('client_pays')?.value || 'France'
        });
        if (!this.form.get('name')?.value) {
          this.form.patchValue({ name: data.raison_sociale });
        }
        this.clientSiretMessage = '✅ Informations auto-remplies depuis le SIRET';
        this.updatePreview();
      } else {
        this.clientSiretMessage = '⚠️ Ce SIRET n\'existe pas dans notre base de données. Veuillez renseigner les informations manuellement.';
      }
    } catch (error) {
      console.error('[SIRET] Erreur lors de la recherche client:', error);
      this.clientSiretMessage = '⚠️ Erreur lors de la recherche. Veuillez renseigner les informations manuellement.';
    }
  }

  onCompteSiretChange() {
    const siret = this.form.get('siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(siret);
    this.form.patchValue({ siret: cleaned });
  }

  async onSiretBlur() {
    const siret = this.form.get('siret')?.value?.trim();
    if (!siret) return;
    
    const cleanedSiret = this.siretService.cleanSiret(siret);
    if (!this.siretService.isValidSiret(cleanedSiret)) {
      this.lookupMessage = 'SIRET invalide (doit contenir 14 chiffres)';
      return;
    }

    this.lookupMessage = 'Recherche en cours...';
    this.prefilling = false;
    
    // D'abord essayer l'API SIRET pour auto-remplir
    try {
      const siretData = await this.siretService.searchBySiret(cleanedSiret).toPromise();
      if (siretData) {
        this.form.patchValue({
          destinataire_facture: siretData.raison_sociale || this.form.get('destinataire_facture')?.value,
          raison_sociale: siretData.raison_sociale || this.form.get('raison_sociale')?.value,
          adresse_ligne1: siretData.adresse_ligne1 || this.form.get('adresse_ligne1')?.value,
          adresse_ligne2: siretData.adresse_ligne2 || this.form.get('adresse_ligne2')?.value,
          code_postal: siretData.code_postal || this.form.get('code_postal')?.value,
          ville: siretData.ville || this.form.get('ville')?.value,
          pays: siretData.pays || this.form.get('pays')?.value || 'France'
        });
        this.lookupMessage = 'Informations auto-remplies depuis le SIRET';
        this.prefilling = true;
        this.updatePreview();
      }
    } catch (error) {
      console.warn('[SIRET] Erreur API, recherche dans la base de données:', error);
    }

    // Ensuite chercher dans la base de données
    let foundInDb = false;
    try {
      const compte = await this.svc.findCompteBySiret(cleanedSiret);
      if (compte) {
        this.form.patchValue({
          destinataire_facture: compte.destinataire_facture || this.form.get('destinataire_facture')?.value,
          raison_sociale: compte.raison_sociale || this.form.get('raison_sociale')?.value,
          adresse_ligne1: compte.adresse_ligne1 || this.form.get('adresse_ligne1')?.value,
          adresse_ligne2: compte.adresse_ligne2 || this.form.get('adresse_ligne2')?.value,
          code_postal: compte.code_postal || this.form.get('code_postal')?.value,
          ville: compte.ville || this.form.get('ville')?.value,
          pays: compte.pays || this.form.get('pays')?.value || 'France',
          commentaire: compte.commentaire || this.form.get('commentaire')?.value,
          compteId: compte.id || null
        });
        this.lookupMessage = '✅ Compte trouvé dans la base de données — champs préremplis';
        this.prefilling = true;
        foundInDb = true;
        this.updatePreview();
      }
    } catch (e) {
      console.warn('Lookup error', e);
    }
    
    // Si ni l'API ni la base de données n'ont trouvé de résultat
    if (!foundInDb && !this.lookupMessage.includes('auto-remplies') && !this.lookupMessage.includes('trouvé')) {
      this.lookupMessage = '⚠️ Ce SIRET n\'existe pas dans notre base de données. Veuillez renseigner les informations manuellement.';
    }
  }

  updatePreview() {
    const v = this.form.value;
    this.svc.setCustomer({
      name: v.name || '',
      email: v.email || '',
      // Émetteur
      siret: v.client_siret || '',
      raison_sociale: v.client_raison_sociale || '',
      adresse_ligne1: v.client_adresse_ligne1 || '',
      adresse_ligne2: v.client_adresse_ligne2 || '',
      code_postal: v.client_code_postal || '',
      ville: v.client_ville || '',
      pays: v.client_pays || 'France',
      // Destinataire
      destinataire_facture: v.destinataire_facture || '',
      compte_siret: v.siret || '',
      compte_raison_sociale: v.raison_sociale || '',
      compte_adresse_ligne1: v.adresse_ligne1 || '',
      compte_adresse_ligne2: v.adresse_ligne2 || '',
      compte_code_postal: v.code_postal || '',
      compte_ville: v.ville || '',
      compte_pays: v.pays || 'France',
      clientId: v.clientId ? Number(v.clientId) : undefined,
      compteId: v.compteId ? Number(v.compteId) : undefined
    });
  }

  onNext() {
    if (this.form.valid) {
      const v = this.form.value;
      this.svc.setCustomer({
        name: v.name.trim(),
        email: v.email?.trim() || undefined,
        // Émetteur (Client)
        siret: v.client_siret || undefined,
        raison_sociale: v.client_raison_sociale || undefined,
        adresse_ligne1: v.client_adresse_ligne1 || undefined,
        adresse_ligne2: v.client_adresse_ligne2 || undefined,
        code_postal: v.client_code_postal || undefined,
        ville: v.client_ville || undefined,
        pays: v.client_pays || 'France',
        // Destinataire (Compte)
        destinataire_facture: v.destinataire_facture || undefined,
        compte_siret: v.siret || undefined,
        compte_raison_sociale: v.raison_sociale || undefined,
        compte_adresse_ligne1: v.adresse_ligne1 || undefined,
        compte_adresse_ligne2: v.adresse_ligne2 || undefined,
        compte_code_postal: v.code_postal || undefined,
        compte_ville: v.ville || undefined,
        compte_pays: v.pays || 'France',
        commentaire: v.commentaire || undefined,
        clientId: v.clientId ? Number(v.clientId) : undefined,
        compteId: v.compteId ? Number(v.compteId) : undefined,
        // Ancien champ pour compatibilité
        address: v.address?.trim() || undefined
      });
      this.nextStep.emit();
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
    }
  }
}

