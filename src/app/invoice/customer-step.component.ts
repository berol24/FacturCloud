import { Component, EventEmitter, Output, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { InvoiceService } from './invoice.service';
import { SiretService } from './siret.service';
import { HttpClient } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { Subject, of, forkJoin } from 'rxjs';
import { environment } from '../../environments/environment';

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

        <!-- SIRET en premier avec autocomplétion -->
        <div class="form-group autocomplete-wrapper">
          <label for="client_siret">SIRET Émetteur</label>
          <div class="autocomplete-container">
            <input
              id="client_siret"
              formControlName="client_siret"
              (input)="onClientSiretInput()"
              (focus)="onClientSiretFocus()"
              (blur)="onClientSiretBlur()"
              placeholder="Rechercher par SIRET ou raison sociale..."
              maxlength="14"
              autocomplete="off"
            />
            <div class="autocomplete-dropdown" *ngIf="clientSuggestions.length > 0 && showClientSuggestions">
              <div
                *ngFor="let suggestion of clientSuggestions"
                class="autocomplete-item"
                (mousedown)="selectClientSuggestion(suggestion)"
              >
                <div class="suggestion-name">{{ suggestion.nom || suggestion.raison_sociale || suggestion.destinataire_facture }}</div>
                <div class="suggestion-siret">{{ suggestion.siret }}</div>
              </div>
            </div>
          </div>
          <span class="hint">Saisissez le SIRET ou la raison sociale pour rechercher</span>
          <div class="lookup-message" *ngIf="clientSiretMessage" [class.success]="clientSiretMessageType === 'success'" [class.error]="clientSiretMessageType === 'error'">
            <svg *ngIf="clientSiretMessageType === 'success'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <svg *ngIf="clientSiretMessageType === 'error'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            {{ clientSiretMessage }}
          </div>
        </div>

        <div class="form-group">
          <label for="name">
            Nom <span class="required">*</span>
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

        <!-- Coordonnées bancaires Émetteur -->
        <div class="section-header" style="margin-top: 24px;">
          <h3>Coordonnées bancaires (Émetteur)</h3>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="client_iban">IBAN</label>
            <input
              id="client_iban"
              formControlName="client_iban"
              placeholder="FR76 1234 5678 9012 3456 7890 123"
              maxlength="34"
            />
            <span class="hint">Format international (15-34 caractères)</span>
          </div>
          <div class="form-group">
            <label for="client_bic">BIC (SWIFT)</label>
            <input
              id="client_bic"
              formControlName="client_bic"
              placeholder="BNPAFRPPXXX"
              maxlength="11"
            />
            <span class="hint">Code SWIFT (8-11 caractères)</span>
          </div>
        </div>

        <!-- Section Destinataire -->
        <div class="section-header" style="margin-top: 32px;">
          <h3>Destinataire (Client facturé)</h3>
        </div>

        <!-- SIRET Destinataire avec autocomplétion -->
        <div class="form-group autocomplete-wrapper">
          <label for="siret">SIRET Destinataire</label>
          <div class="autocomplete-container">
            <input
              id="siret"
              formControlName="siret"
              (input)="onCompteSiretInput()"
              (focus)="onCompteSiretFocus()"
              (blur)="onSiretBlur()"
              placeholder="Rechercher par SIRET ou raison sociale..."
              maxlength="14"
              autocomplete="off"
            />
            <div class="autocomplete-dropdown" *ngIf="compteSuggestions && compteSuggestions.length > 0 && showCompteSuggestions">
              <div
                *ngFor="let suggestion of compteSuggestions; let i = index"
                class="autocomplete-item"
                (mousedown)="selectCompteSuggestion(suggestion)"
                (click)="selectCompteSuggestion(suggestion)"
              >
                <div class="suggestion-name">{{ suggestion.destinataire_facture || suggestion.nom || suggestion.raison_sociale || 'Nom non disponible' }}</div>
                <div class="suggestion-siret">{{ suggestion.siret || 'SIRET non disponible' }}</div>
                <div class="suggestion-address" *ngIf="suggestion.ville || suggestion.code_postal" style="color: #aaa; font-size: 12px; margin-top: 2px;">
                  {{ suggestion.ville }}{{ suggestion.code_postal ? ', ' + suggestion.code_postal : '' }}
                </div>
              </div>
            </div>
          </div>
          <span class="hint">Saisissez le SIRET ou la raison sociale pour rechercher</span>
          <div class="lookup-message" *ngIf="lookupMessage" [class.success]="lookupMessageType === 'success'" [class.error]="lookupMessageType === 'error'">
            <svg *ngIf="lookupMessageType === 'success'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <svg *ngIf="lookupMessageType === 'error'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-right: 6px;">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            {{ lookupMessage }}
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
      color: #ffffff;
      margin-bottom: 6px;
    }

    input, textarea, select {
      width: 98%;
      padding: 12px 16px;
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 6px;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.2s ease;
    }

    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: #ffffff;
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
    }

    input:hover, textarea:hover, select:hover {
      border-color: #3a3a3a;
    }

    input::placeholder, textarea::placeholder {
      color: #666666;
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
      margin-top: 4px;
      padding: 4px 8px;
      border-radius: 4px;
      font-style: normal;
      display: block;
      width: 100%;
      word-wrap: break-word;
      position: relative;
      z-index: 1;
      line-height: 1.3;
      min-height: 20px;
      box-sizing: border-box;
    }

    .lookup-message.success {
      background-color: rgba(212, 237, 218, 0.15);
      color: #155724;
      border: 1px solid rgba(195, 230, 203, 0.5);
    }

    .lookup-message.error {
      background-color: rgba(248, 215, 218, 0.15);
      color: #721c24;
      border: 1px solid rgba(245, 198, 203, 0.5);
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

    .autocomplete-wrapper {
      position: relative;
    }

    .autocomplete-container {
      position: relative !important;
      overflow: visible !important; /* Important pour que le dropdown soit visible */
      z-index: 1;
    }

    .autocomplete-wrapper {
      position: relative !important;
      overflow: visible !important; /* Important pour que le dropdown soit visible */
    }

    .autocomplete-dropdown {
      position: absolute !important;
      top: 100% !important;
      left: 0 !important;
      right: 0 !important;
      background: #1a1a1a !important;
      border: 1px solid #ffffff !important;
      border-radius: 8px !important;
      margin-top: 4px !important;
      max-height: 300px !important;
      overflow-y: auto !important;
      z-index: 9999 !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5) !important;
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }

    .autocomplete-dropdown::-webkit-scrollbar {
      width: 8px;
    }

    .autocomplete-dropdown::-webkit-scrollbar-track {
      background: #1a1a1a;
    }

    .autocomplete-dropdown::-webkit-scrollbar-thumb {
      background: #ffffff;
      border-radius: 4px;
    }

    .autocomplete-item {
      padding: 12px 16px;
      cursor: pointer;
      border-bottom: 1px solid #2a2a2a;
      transition: background 0.2s ease;
    }

    .autocomplete-item:hover {
      background: #2a2a2a;
    }

    .autocomplete-item:last-child {
      border-bottom: none;
    }

    .suggestion-name {
      font-weight: 600;
      color: #ffffff;
      font-size: 14px;
      margin-bottom: 4px;
    }

    .suggestion-siret {
      font-size: 12px;
      color: #888888;
      font-family: monospace;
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
  clientSiretMessageType: 'success' | 'error' | '' = '';
  lookupMessageType: 'success' | 'error' | '' = '';
  prefilling = false;
  clientSuggestions: any[] = [];
  showClientSuggestions = false;
  compteSuggestions: any[] = [];
  showCompteSuggestions = false;
  private clientSearchSubject = new Subject<string>();
  private compteSearchSubject = new Subject<string>();

  constructor(
    private fb: FormBuilder, 
    private svc: InvoiceService,
    private siretService: SiretService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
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
      client_iban: [''], // IBAN de l'émetteur
      client_bic: [''], // BIC de l'émetteur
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
        client_iban: currentInvoice.customer.iban || '',
        client_bic: currentInvoice.customer.bic || '',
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

    // Configuration de la recherche en temps réel pour les comptes (destinataires)
    // Recherche UNIQUEMENT dans la table Compte (pas dans Client)
    this.compteSearchSubject.pipe(
      debounceTime(300), // Augmenté à 300ms pour réduire les annulations
      distinctUntilChanged(),
      switchMap((query: string) => {
        if (!query || query.length < 2) {
          this.compteSuggestions = [];
          this.showCompteSuggestions = false;
          return of([]);
        }
        console.log('[AUTOCOMPLETE COMPTE] Recherche pour:', query);
        // Rechercher UNIQUEMENT dans les comptes pour le destinataire
        // ✅ CORRECTION: Utiliser l'URL complète du backend
        const apiBase = environment.production ? environment.apiUrl : 'http://localhost:3000';
        return this.http.get<any>(`${apiBase}/comptes?search=${encodeURIComponent(query)}`, {
          headers: { 'Cache-Control': 'no-cache' } // Désactiver le cache pour éviter les 304
        }).pipe(
          catchError((error) => {
            if (error.error && typeof error.error === 'string') {
              console.warn('[AUTOCOMPLETE COMPTE] Erreur parsing JSON comptes:', error.error.substring(0, 200));
            } else {
              console.warn('[AUTOCOMPLETE COMPTE] Erreur recherche comptes:', error);
            }
            return of([]);
          }),
          switchMap((response: any) => {
            try {
              console.log('[AUTOCOMPLETE COMPTE] Réponse brute reçue:', response, 'Type:', typeof response, 'IsArray:', Array.isArray(response));
              if (!response) {
                console.log('[AUTOCOMPLETE COMPTE] Réponse vide');
                return of([]);
              }
              if (typeof response === 'string') {
                console.warn('[AUTOCOMPLETE COMPTE] Réponse comptes est une string, ignorée');
                return of([]);
              }
              // ✅ CORRECTION: Gérer la réponse paginée { data: [...], total, page, ... }
              let comptes: any[] = [];
              if (Array.isArray(response)) {
                comptes = response;
              } else if (response.data && Array.isArray(response.data)) {
                comptes = response.data;
              } else if (response) {
                comptes = [response];
              }
              console.log('[AUTOCOMPLETE COMPTE] Comptes normalisés:', comptes.length, comptes);
              return of(comptes);
            } catch (e) {
              console.warn('[AUTOCOMPLETE COMPTE] Erreur parsing comptes:', e);
              return of([]);
            }
          })
        );
      })
    ).subscribe({
      next: (results: any[]) => {
        try {
          const safeResults = Array.isArray(results) ? results : [];
          console.log('[AUTOCOMPLETE COMPTE] Résultats reçus dans subscribe:', safeResults.length);
          console.log('[AUTOCOMPLETE COMPTE] Premier résultat (structure):', safeResults.length > 0 ? safeResults[0] : 'aucun');
          
          // Toujours mettre à jour les suggestions même si le tableau est vide
          this.compteSuggestions = safeResults.slice(0, 10);
          
          // FORCER showCompteSuggestions à true si on a des résultats
          if (safeResults.length > 0) {
            this.showCompteSuggestions = true;
            console.log('[AUTOCOMPLETE COMPTE] ✅ showCompteSuggestions FORCÉ à true car on a', safeResults.length, 'résultats');
          } else {
            this.showCompteSuggestions = false;
            console.log('[AUTOCOMPLETE COMPTE] ⚠️ showCompteSuggestions mis à false car aucun résultat');
          }
          
          // Forcer la détection de changement immédiatement
          this.cdr.detectChanges();
          
          // Vérifier après un court délai si showCompteSuggestions est toujours correct
          setTimeout(() => {
            console.log('[AUTOCOMPLETE COMPTE] Vérification après timeout:', {
              compteSuggestionsLength: this.compteSuggestions.length,
              showCompteSuggestions: this.showCompteSuggestions,
              'show devrait être': this.compteSuggestions.length > 0
            });
            // Si on a des suggestions mais que show est false, le corriger
            if (this.compteSuggestions.length > 0 && !this.showCompteSuggestions) {
              console.warn('[AUTOCOMPLETE COMPTE] ⚠️ CORRECTION: showCompteSuggestions était false alors qu\'on a des suggestions, correction...');
              this.showCompteSuggestions = true;
              this.cdr.detectChanges();
            }
          }, 100);
        } catch (e) {
          console.error('[AUTOCOMPLETE COMPTE] Erreur dans subscribe:', e);
          this.compteSuggestions = [];
          this.showCompteSuggestions = false;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('[AUTOCOMPLETE COMPTE] Erreur dans le flux:', error);
        this.compteSuggestions = [];
        this.showCompteSuggestions = false;
      }
    });

    // Configuration de la recherche en temps réel pour les clients (émetteurs)
    // Recherche UNIQUEMENT dans la table Client (pas dans Compte)
    this.clientSearchSubject.pipe(
      debounceTime(300), // Augmenté à 300ms pour réduire les annulations
      distinctUntilChanged(),
      switchMap((query: string) => {
        if (!query || query.length < 2) {
          this.clientSuggestions = [];
          this.showClientSuggestions = false;
          return of([]);
        }
        // Rechercher UNIQUEMENT dans les clients pour l'émetteur
        // ✅ CORRECTION: Utiliser l'URL complète du backend
        const apiBase = environment.production ? environment.apiUrl : 'http://localhost:3000';
        return this.http.get<any>(`${apiBase}/clients?search=${encodeURIComponent(query)}`, {
          headers: { 'Cache-Control': 'no-cache' } // Désactiver le cache pour éviter les 304
        }).pipe(
          catchError((error) => {
            if (error.error && typeof error.error === 'string') {
              console.warn('[AUTOCOMPLETE CLIENT] Erreur parsing JSON clients:', error.error.substring(0, 200));
            } else {
              console.warn('[AUTOCOMPLETE CLIENT] Erreur recherche clients:', error);
            }
            return of([]);
          }),
          switchMap((response: any) => {
            try {
              if (!response) return of([]);
              if (typeof response === 'string') {
                console.warn('[AUTOCOMPLETE CLIENT] Réponse clients est une string, ignorée');
                return of([]);
              }
              // ✅ CORRECTION: Gérer la réponse paginée { data: [...], total, page, ... }
              let clients: any[] = [];
              if (Array.isArray(response)) {
                clients = response;
              } else if (response.data && Array.isArray(response.data)) {
                clients = response.data;
              } else if (response) {
                clients = [response];
              }
              return of(clients);
            } catch (e) {
              console.warn('[AUTOCOMPLETE CLIENT] Erreur parsing clients:', e);
              return of([]);
            }
          })
        );
      })
    ).subscribe({
      next: (results: any[]) => {
        try {
          const safeResults = Array.isArray(results) ? results : [];
          this.clientSuggestions = safeResults.slice(0, 10);
          this.showClientSuggestions = safeResults.length > 0;
          this.cdr.detectChanges(); // Forcer la mise à jour de la vue
        } catch (e) {
          console.error('[AUTOCOMPLETE CLIENT] Erreur dans subscribe:', e);
          this.clientSuggestions = [];
          this.showClientSuggestions = false;
        }
      },
      error: (error) => {
        console.error('[AUTOCOMPLETE CLIENT] Erreur dans le flux:', error);
        this.clientSuggestions = [];
        this.showClientSuggestions = false;
      }
    });
  }

  onClientSiretInput() {
    const query = this.form.get('client_siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(query);
    
    // Toujours déclencher l'autocomplétion si on a au moins 2 caractères
    if (query.length >= 2) {
      this.clientSiretMessage = '';
      this.clientSiretMessageType = '';
      this.clientSearchSubject.next(query);
    } else {
      this.clientSuggestions = [];
      this.showClientSuggestions = false;
      this.clientSiretMessage = '';
      this.clientSiretMessageType = '';
    }
    
    // Si c'est un SIRET valide (14 chiffres), faire une recherche automatique pour préremplir
    if (this.siretService.isValidSiret(cleaned)) {
      this.siretService.searchBySiret(cleaned).subscribe({
        next: (data) => {
          if (data) {
            // Préremplir automatiquement sans message
            const patchData: any = {};
            if (data.raison_sociale) {
              patchData.client_raison_sociale = data.raison_sociale;
              if (!this.form.get('name')?.value) {
                patchData.name = data.raison_sociale;
              }
            }
            if (data.adresse_ligne1) patchData.client_adresse_ligne1 = data.adresse_ligne1;
            if (data.adresse_ligne2) patchData.client_adresse_ligne2 = data.adresse_ligne2;
            if (data.code_postal) patchData.client_code_postal = data.code_postal;
            if (data.ville) patchData.client_ville = data.ville;
            if (data.pays) patchData.client_pays = data.pays;
            if (data.iban) patchData.client_iban = data.iban;
            if (data.bic) patchData.client_bic = data.bic;
            
            this.form.patchValue(patchData, { emitEvent: true });
            this.clientSiretMessage = '';
      this.clientSiretMessageType = ''; // Pas de message de succès
            this.updatePreview();
          } else {
            this.clientSiretMessage = 'SIRET introuvable';
            this.clientSiretMessageType = 'error';
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.clientSiretMessage = 'SIRET introuvable';
          this.clientSiretMessageType = 'error';
          this.cdr.detectChanges();
        }
      });
    }
  }

  onClientSiretFocus() {
    const query = this.form.get('client_siret')?.value || '';
    if (query.length >= 2 && this.clientSuggestions.length > 0) {
      this.showClientSuggestions = true;
    }
  }

  selectClientSuggestion(suggestion: any) {
    this.showClientSuggestions = false;
    const siret = suggestion.siret || '';
    console.log('[AUTOCOMPLETE] Suggestion client sélectionnée:', suggestion);
    
    const patchData: any = {
      client_siret: siret
    };
    
    // ✅ IMPORTANT: Sauvegarder l'ID du client sélectionné
    if (suggestion.id) {
      patchData.clientId = suggestion.id;
      console.log('[AUTOCOMPLETE] ✅ ClientId sauvegardé:', suggestion.id);
    }
    
    // Préremplir les champs avec les données de la suggestion
    if (suggestion.raison_sociale || suggestion.nom || suggestion.destinataire_facture) {
      patchData.name = suggestion.raison_sociale || suggestion.nom || suggestion.destinataire_facture || '';
      patchData.client_raison_sociale = suggestion.raison_sociale || '';
    }
    if (suggestion.adresse_ligne1) patchData.client_adresse_ligne1 = suggestion.adresse_ligne1;
    if (suggestion.adresse_ligne2) patchData.client_adresse_ligne2 = suggestion.adresse_ligne2;
    if (suggestion.code_postal) patchData.client_code_postal = suggestion.code_postal;
    if (suggestion.ville) patchData.client_ville = suggestion.ville;
    if (suggestion.pays) patchData.client_pays = suggestion.pays;
    if (suggestion.email) patchData.email = suggestion.email;
    if (suggestion.iban) patchData.client_iban = suggestion.iban;
    if (suggestion.bic) patchData.client_bic = suggestion.bic;
    
    console.log('[AUTOCOMPLETE] Données à patcher:', patchData);
    this.form.patchValue(patchData, { emitEvent: true });
    console.log('[AUTOCOMPLETE] Formulaire après patch:', this.form.value);
    
    setTimeout(() => {
      this.clientSiretMessage = 'Informations préremplies depuis la base de données';
      this.clientSiretMessageType = 'success';
      this.updatePreview();
      this.cdr.detectChanges();
    }, 0);
  }

  onClientSiretChange() {
    const siret = this.form.get('client_siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(siret);
    this.form.patchValue({ client_siret: cleaned });
  }

  onClientSiretBlur() {
    // Attendre un peu avant de masquer les suggestions pour permettre le clic
    setTimeout(() => {
      this.showClientSuggestions = false;
      this.cdr.detectChanges();
    }, 200);
  }

  onCompteSiretInput() {
    const query = this.form.get('siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(query);
    
    console.log('[COMPTE INPUT] Query:', query, 'Cleaned:', cleaned);
    
    // Toujours déclencher l'autocomplétion si on a au moins 2 caractères
    if (query.length >= 2) {
      this.lookupMessage = '';
      this.lookupMessageType = '';
      // Ne pas masquer les suggestions pendant la recherche
      console.log('[COMPTE INPUT] Déclenchement recherche autocomplétion');
      this.compteSearchSubject.next(query);
    } else {
      this.compteSuggestions = [];
      this.showCompteSuggestions = false;
      this.lookupMessage = '';
      this.lookupMessageType = '';
    }
    
    // Si c'est un SIRET valide (14 chiffres), faire une recherche automatique pour préremplir
    // Mais ne pas empêcher l'affichage des suggestions
    if (this.siretService.isValidSiret(cleaned)) {
      console.log('[COMPTE INPUT] SIRET valide détecté, recherche pour préremplissage dans les COMPTES uniquement');
      // Utiliser searchCompteBySiret pour chercher UNIQUEMENT dans les comptes
      this.siretService.searchCompteBySiret(cleaned).subscribe({
        next: (data) => {
          console.log('[COMPTE INPUT] Données reçues pour préremplissage:', data);
          if (data) {
            // Préremplir automatiquement sans message
            const patchData: any = {};
            if (data.raison_sociale) {
              patchData.destinataire_facture = data.raison_sociale;
              patchData.raison_sociale = data.raison_sociale;
            }
            if (data.adresse_ligne1) patchData.adresse_ligne1 = data.adresse_ligne1;
            if (data.adresse_ligne2) patchData.adresse_ligne2 = data.adresse_ligne2;
            if (data.code_postal) patchData.code_postal = data.code_postal;
            if (data.ville) patchData.ville = data.ville;
            if (data.pays) patchData.pays = data.pays;
            
            this.form.patchValue(patchData, { emitEvent: true });
            this.lookupMessage = '';
      this.lookupMessageType = ''; // Pas de message de succès
            this.updatePreview();
            console.log('[COMPTE INPUT] ✅ Préremplissage réussi');
            // Ne pas masquer les suggestions après préremplissage
            // Les suggestions peuvent toujours être affichées si l'utilisateur veut voir d'autres options
          } else {
            console.log('[COMPTE INPUT] ⚠️ SIRET introuvable dans les comptes');
            this.lookupMessage = 'SIRET introuvable';
            this.lookupMessageType = 'error';
          }
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('[COMPTE INPUT] ❌ Erreur lors de la recherche:', error);
          this.lookupMessage = 'SIRET introuvable';
          this.lookupMessageType = 'error';
          this.cdr.detectChanges();
        }
      });
    }
  }

  onCompteSiretFocus() {
    const query = this.form.get('siret')?.value || '';
    console.log('[AUTOCOMPLETE COMPTE] Focus - query:', query, 'suggestions:', this.compteSuggestions.length);
    if (query.length >= 2) {
      // Si on a déjà des suggestions, les afficher
      if (this.compteSuggestions.length > 0) {
        this.showCompteSuggestions = true;
        console.log('[AUTOCOMPLETE COMPTE] Affichage des suggestions existantes');
      } else {
        // Sinon, déclencher une recherche
        console.log('[AUTOCOMPLETE COMPTE] Déclenchement d\'une nouvelle recherche');
        this.compteSearchSubject.next(query);
      }
      this.cdr.detectChanges();
    }
  }

  selectCompteSuggestion(suggestion: any) {
    console.log('[AUTOCOMPLETE COMPTE] Suggestion sélectionnée (COMPLET):', JSON.stringify(suggestion, null, 2));
    this.showCompteSuggestions = false;
    const siret = suggestion.siret || '';
    
    const patchData: any = {
      siret: siret
    };
    
    // Préremplir les champs du destinataire - vérifier toutes les propriétés possibles
    if (suggestion.destinataire_facture) {
      patchData.destinataire_facture = suggestion.destinataire_facture;
    } else if (suggestion.raison_sociale) {
      patchData.destinataire_facture = suggestion.raison_sociale;
    }
    
    if (suggestion.raison_sociale) {
      patchData.raison_sociale = suggestion.raison_sociale;
    }
    
    if (suggestion.adresse_ligne1) patchData.adresse_ligne1 = suggestion.adresse_ligne1;
    if (suggestion.adresse_ligne2) patchData.adresse_ligne2 = suggestion.adresse_ligne2;
    if (suggestion.code_postal) patchData.code_postal = suggestion.code_postal;
    if (suggestion.ville) patchData.ville = suggestion.ville;
    if (suggestion.pays) patchData.pays = suggestion.pays;
    
    // Si le compte a un ID, le sauvegarder
    if (suggestion.id) {
      patchData.compteId = suggestion.id;
    }
    
    console.log('[AUTOCOMPLETE COMPTE] Données à patcher:', patchData);
    this.form.patchValue(patchData, { emitEvent: true });
    console.log('[AUTOCOMPLETE COMPTE] Formulaire après patch:', this.form.value);
    
    setTimeout(() => {
      this.lookupMessage = '';
      this.lookupMessageType = ''; // Pas de message de succès
      this.updatePreview();
      this.cdr.detectChanges();
    }, 0);
  }

  onCompteSiretChange() {
    const siret = this.form.get('siret')?.value || '';
    const cleaned = this.siretService.cleanSiret(siret);
    this.form.patchValue({ siret: cleaned });
  }

  onSiretBlur() {
    // Attendre un peu avant de masquer les suggestions pour permettre le clic
    // Ne masquer que si on n'a pas cliqué sur une suggestion
    setTimeout(() => {
      // Vérifier si on a toujours des suggestions avant de masquer
      // Si on a des suggestions, on les garde affichées
      if (this.compteSuggestions.length === 0) {
        this.showCompteSuggestions = false;
        console.log('[AUTOCOMPLETE COMPTE] Blur: masquage car aucune suggestion');
      } else {
        // Garder les suggestions affichées même après blur si on en a
        console.log('[AUTOCOMPLETE COMPTE] Blur: on garde les suggestions car on en a', this.compteSuggestions.length);
        // Ne pas masquer, garder showCompteSuggestions à true
      }
      this.cdr.detectChanges();
    }, 300); // Augmenté à 300ms pour laisser plus de temps pour cliquer
  }

  updatePreview() {
    const v = this.form.value;
    this.svc.setCustomer({
      name: v.name || v.client_raison_sociale || '',
      email: v.email || '',
      // Émetteur
      siret: v.client_siret || '',
      raison_sociale: v.client_raison_sociale || '',
      adresse_ligne1: v.client_adresse_ligne1 || '',
      adresse_ligne2: v.client_adresse_ligne2 || '',
      code_postal: v.client_code_postal || '',
      ville: v.client_ville || '',
      pays: v.client_pays || 'France',
      iban: v.client_iban || '',
      bic: v.client_bic || '',
      // Destinataire
      destinataire_facture: v.destinataire_facture || '',
      compte_siret: v.siret || '',
      compte_raison_sociale: v.raison_sociale || '',
      compte_adresse_ligne1: v.adresse_ligne1 || '',
      compte_adresse_ligne2: v.adresse_ligne2 || '',
      compte_code_postal: v.code_postal || '',
      compte_ville: v.ville || '',
      compte_pays: v.pays || 'France',
      commentaire: v.commentaire || '',
      clientId: v.clientId ? Number(v.clientId) : undefined,
      compteId: v.compteId ? Number(v.compteId) : undefined,
      address: v.address || ''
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
        iban: v.client_iban || undefined,
        bic: v.client_bic || undefined,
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

