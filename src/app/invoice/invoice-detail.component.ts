import { Component, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { InvoiceService } from './invoice.service';
import { InvoicePreviewComponent } from './invoice-preview.component';
import { SiretService } from './siret.service';
import { PaymentService, PaymentInfo, Payment, CreatePaymentDto } from '../services/payment.service';

@Component({
  selector: 'invoice-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, InvoicePreviewComponent],
  template: `
    <div class="detail-container">
      <div *ngIf="isLoading()" class="loading-state">
        <p>Chargement de la facture...</p>
      </div>

      <div *ngIf="!isLoading() && invoice" class="invoice-detail">
        <div class="detail-header">
          <div class="header-left">
            <button class="btn-back" (click)="goBack()">← Retour</button>
            <h1>Facture #{{ invoice.numero_facture || invoice.id }}</h1>
            <div class="invoice-meta">
              <span class="meta-badge" [class]="'type-' + (invoice.type || 'facture')">
                {{ invoice.type || 'facture' }}
              </span>
              <span class="meta-date">{{ formatDate(invoice.date_emission || invoice.date) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-actions" style="display:flex;gap:12px;margin-bottom:24px;align-items:center;flex-wrap:wrap;padding:16px;background:#1a1a1a;border-radius:8px;border:2px solid #333333;">
          <button *ngIf="invoice?.etat === 'brouillon' && !editMode()" class="btn" (click)="startEdit()" style="min-width:120px;padding:12px 24px;font-weight:600;">Modifier</button>
          <button *ngIf="editMode()" class="btn" (click)="saveEdit()" [disabled]="isLoading()" style="min-width:120px;padding:12px 24px;font-weight:600;background:#ffffff;color:#1a1a1a;">
            <span *ngIf="!isLoading()">Enregistrer</span>
            <span *ngIf="isLoading()">Enregistrement...</span>
          </button>
          <button *ngIf="editMode()" class="btn-secondary" (click)="cancelEdit()" [disabled]="isLoading()" style="min-width:120px;padding:12px 24px;font-weight:600;">Annuler</button>
          <button *ngIf="invoice?.etat !== 'publie' && !editMode()" class="btn-danger" (click)="onDelete()" style="min-width:120px;padding:12px 24px;font-weight:600;">Supprimer</button>
          <button *ngIf="invoice?.etat !== 'finalise' && invoice?.etat !== 'publie' && !editMode()" class="btn" (click)="onFinalize()" style="min-width:120px;padding:12px 24px;font-weight:600;">Finaliser</button>
          <button *ngIf="invoice?.etat === 'finalise' && !editMode()" class="btn" (click)="onPublish()" style="min-width:120px;padding:12px 24px;font-weight:600;">Publier</button>
          <button *ngIf="invoice?.etat === 'publie' && !editMode()" class="btn" (click)="onDownloadPdf()" style="min-width:120px;padding:12px 24px;font-weight:600;">Télécharger PDF</button>
          <div *ngIf="invoice?.etat === 'publie'" style="margin-left:8px;color:#888;font-size:14px;font-weight:500;">Facture publiée — immuable</div>
        </div>

        <!-- Layout avec preview à côté en mode édition -->
        <div *ngIf="!editMode()" class="detail-content">
          <div class="detail-section">
            <h3>Informations client</h3>
            <div class="info-card">
              <div class="info-row" *ngIf="invoice.client?.nom || invoice.client?.name">
                <span class="label">Nom:</span>
                <span class="value">{{ invoice.client?.nom || invoice.client?.name }}</span>
              </div>
              <div class="info-row" *ngIf="invoice.client?.email">
                <span class="label">Email:</span>
                <span class="value">{{ invoice.client.email }}</span>
              </div>
              <div class="info-row" *ngIf="invoice.clientId">
                <span class="label">ID Client:</span>
                <span class="value">#{{ invoice.clientId }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h3>Détails financiers</h3>
            <div class="totals-card">
              <div class="total-row">
                <span class="label">Sous-total HT:</span>
                <span class="value">{{ formatCurrency(invoice.total_ht || invoice.subtotal) }}</span>
              </div>
              <div class="total-row">
                <span class="label">TVA:</span>
                <span class="value">{{ formatCurrency(invoice.total_tva || invoice.tax) }}</span>
              </div>
              <div class="total-row final">
                <span class="label">Total TTC:</span>
                <span class="value">{{ formatCurrency(invoice.total_ttc || invoice.total) }}</span>
              </div>
            </div>
          </div>

          <div class="detail-section" *ngIf="invoice.moyen_paiement || invoice.payment">
            <h3>Informations de paiement</h3>
            <div class="info-card">
              <div class="info-row">
                <span class="label">Moyen de paiement:</span>
                <span class="value">{{ invoice.moyen_paiement || invoice.payment }}</span>
              </div>
            </div>
          </div>

          <!-- Section Gestion des paiements -->
          <div class="detail-section" *ngIf="invoice.etat === 'publie'">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <h3>Gestion des paiements</h3>
              <button 
                class="btn" 
                (click)="showAddPaymentForm = !showAddPaymentForm" 
                [disabled]="paymentInfo()?.paid_status === 'paye'"
                style="min-width: 150px; padding: 10px 20px; font-weight: 600;">
                {{ showAddPaymentForm ? 'Annuler' : '+ Enregistrer un paiement' }}
              </button>
            </div>

            <!-- Informations de paiement -->
            <div class="info-card" style="margin-bottom: 16px;">
              <div class="info-row">
                <span class="label">Statut de paiement:</span>
                <span class="value" [style.color]="getPaymentStatusColor(paymentInfo()?.paid_status)">
                  {{ formatPaymentStatus(paymentInfo()?.paid_status) }}
                </span>
              </div>
              <div class="info-row">
                <span class="label">Total TTC:</span>
                <span class="value">{{ formatCurrency(getTotalTTC()) }}</span>
              </div>
              <div class="info-row">
                <span class="label">Total payé:</span>
                <span class="value" style="color: #4ade80;">{{ formatCurrency(getTotalPaye()) }}</span>
              </div>
              <div class="info-row">
                <span class="label">Montant restant:</span>
                <span class="value" [style.color]="getMontantRestant() > 0 ? '#f87171' : '#4ade80'">
                  {{ formatCurrency(getMontantRestant()) }}
                </span>
              </div>
              <div class="info-row" *ngIf="paymentInfo()?.paid_date">
                <span class="label">Date de paiement complet:</span>
                <span class="value">{{ formatDate(paymentInfo()!.paid_date!) }}</span>
              </div>
            </div>

            <!-- Formulaire d'ajout de paiement -->
            <div *ngIf="showAddPaymentForm && paymentInfo()?.paid_status !== 'paye'" 
                 style="margin-bottom: 24px; padding: 24px; background: linear-gradient(135deg, #1a1a1a 0%, #252525 100%); border: 1px solid #3a3a3a; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);">
              <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #3a3a3a;">
                <h4 style="margin: 0; color: #fff; font-size: 18px; font-weight: 600;">Nouveau paiement</h4>
              </div>
              
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 20px;">
                <div class="form-field">
                  <label style="display: block; margin-bottom: 8px; color: #ccc; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">
                    Date du paiement <span style="color: #f87171;">*</span>
                  </label>
                  <input 
                    type="date" 
                    [(ngModel)]="newPayment.date" 
                    [max]="today"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #444; border-radius: 8px; background: #2a2a2a; color: #fff; font-size: 15px; transition: all 0.2s;"
                    onfocus="this.style.borderColor='#3b82f6'; this.style.background='#2f2f2f';"
                    onblur="this.style.borderColor='#444'; this.style.background='#2a2a2a';" />
                </div>
                
                <div class="form-field">
                  <label style="display: block; margin-bottom: 8px; color: #ccc; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">
                    Montant (€) <span style="color: #f87171;">*</span>
                  </label>
                  <input 
                    type="number" 
                    [(ngModel)]="newPayment.montant" 
                    [max]="getMontantRestant()"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    (focus)="onInputFocus($event)"
                    (blur)="onInputBlur($event)"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #444; border-radius: 8px; background: #2a2a2a; color: #fff; font-size: 15px; transition: all 0.2s;" />
                  <div style="margin-top: 8px; padding: 10px 12px; background: rgba(59, 130, 246, 0.1); border-left: 3px solid #3b82f6; border-radius: 6px;">
                    <span style="color: #93c5fd; font-size: 12px; font-weight: 500;">
                      Montant restant: <strong style="color: #fff;">{{ formatCurrency(getMontantRestant()) }}</strong>
                    </span>
                  </div>
                </div>
                
                <div class="form-field">
                  <label style="display: block; margin-bottom: 8px; color: #ccc; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">
                    Moyen de paiement <span style="color: #f87171;">*</span>
                  </label>
                  <select 
                    [(ngModel)]="newPayment.moyen"
                    (focus)="onInputFocus($event)"
                    (blur)="onInputBlur($event)"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #444; border-radius: 8px; background: #2a2a2a; color: #fff; font-size: 15px; transition: all 0.2s; cursor: pointer;">
                    <option value="" disabled>-- Sélectionner --</option>
                    <option value="cheque">Chèque</option>
                    <option value="virement">Virement bancaire</option>
                    <option value="carte">Carte bancaire</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                
                <div class="form-field" style="grid-column: 1 / -1;">
                  <label style="display: block; margin-bottom: 8px; color: #ccc; font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">
                    Référence <span style="color: #f87171;">*</span>
                  </label>
                  <input 
                    type="text" 
                    [(ngModel)]="newPayment.reference" 
                    placeholder="Ex: Chèque n°1234, Virement REF-2026-001, etc."
                    (focus)="onInputFocus($event)"
                    (blur)="onInputBlur($event)"
                    style="width: 100%; padding: 14px 16px; border: 2px solid #444; border-radius: 8px; background: #2a2a2a; color: #fff; font-size: 15px; transition: all 0.2s;" />
                </div>
              </div>
              
              <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 24px; padding-top: 20px; border-top: 2px solid #3a3a3a;">
                <div *ngIf="newPayment.montant && newPayment.montant > getMontantRestant() + 0.01" 
                     style="padding: 14px 16px; background: linear-gradient(135deg, rgba(248, 113, 113, 0.15) 0%, rgba(239, 68, 68, 0.1) 100%); border: 2px solid #f87171; border-radius: 8px; color: #fca5a5; font-size: 14px; animation: shake 0.5s;">
                  Le montant saisi (<strong>{{ formatCurrency(newPayment.montant) }}</strong>) dépasse le montant restant (<strong>{{ formatCurrency(getMontantRestant()) }}</strong>)
                </div>
                
                <div style="display: flex; gap: 12px; justify-content: flex-end;">
                  <button 
                    class="btn-secondary" 
                    (click)="cancelAddPayment()"
                    (mouseenter)="onCancelButtonHover($event)"
                    (mouseleave)="onCancelButtonLeave($event)"
                    style="min-width: 120px; padding: 12px 24px; font-weight: 600; background: transparent; border: 2px solid #555; color: #ccc; border-radius: 8px; transition: all 0.2s;">
                    Annuler
                  </button>
                  <button 
                    class="btn" 
                    (click)="addPayment()" 
                    [disabled]="!canAddPayment() || isLoadingPayment()"
                    (mouseenter)="onPaymentButtonHover($event)"
                    (mouseleave)="onPaymentButtonLeave($event)"
                    [style.opacity]="(!canAddPayment() || isLoadingPayment()) ? '0.5' : '1'"
                    [style.cursor]="(!canAddPayment() || isLoadingPayment()) ? 'not-allowed' : 'pointer'"
                    style="min-width: 140px; padding: 12px 24px; font-weight: 600; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #fff; border: none; border-radius: 8px; transition: all 0.2s; box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);">
                    <span *ngIf="!isLoadingPayment()">Enregistrer</span>
                    <span *ngIf="isLoadingPayment()">Enregistrement...</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Liste des paiements -->
            <div *ngIf="paymentInfo()" style="margin-top: 24px;">
              <div *ngIf="paymentInfo()!.paiements.length === 0 && !isLoadingPaymentInfo()" 
                   style="padding: 40px; text-align: center; background: #1a1a1a; border: 2px dashed #444; border-radius: 12px;">
                <span style="color: #888; font-style: italic; font-size: 14px;">Aucun paiement enregistré</span>
              </div>
              
              <div *ngIf="isLoadingPaymentInfo()" 
                   style="padding: 40px; text-align: center; background: #1a1a1a; border: 2px solid #444; border-radius: 12px;">
                <span style="color: #888; font-style: italic; font-size: 14px;">Chargement...</span>
              </div>
              
              <div *ngFor="let paiement of paymentInfo()!.paiements; trackBy: trackByPaymentId; let i = index" 
                   style="margin-bottom: 16px; padding: 20px; background: linear-gradient(135deg, #1a1a1a 0%, #252525 100%); border: 1px solid #3a3a3a; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2); transition: all 0.2s;"
                   [style.borderLeft]="'4px solid #3b82f6'"
                   onmouseover="this.style.transform='translateX(4px)'; this.style.boxShadow='0 4px 12px rgba(0, 0, 0, 0.3)';"
                   onmouseout="this.style.transform='translateX(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.2)';">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 20px;">
                  <div style="flex: 1; display: flex; align-items: center; gap: 16px;">
                    <div style="flex: 1;">
                      <div style="display: flex; align-items: baseline; gap: 16px; margin-bottom: 8px; flex-wrap: wrap;">
                        <span style="color: #fff; font-weight: 700; font-size: 20px; letter-spacing: -0.5px;">
                          {{ formatCurrency(parseFloat(paiement.montant)) }}
                        </span>
                        <span style="padding: 4px 12px; background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 6px; color: #93c5fd; font-size: 12px; font-weight: 500; text-transform: uppercase;">
                          {{ formatPaymentMethod(paiement.moyen) }}
                        </span>
                        <span style="color: #888; font-size: 13px;">
                          {{ formatDate(paiement.date) }}
                        </span>
                      </div>
                      <div style="color: #aaa; font-size: 13px; margin-top: 4px;">
                        <span>Réf: <strong style="color: #ccc;">{{ paiement.reference }}</strong></span>
                      </div>
                    </div>
                  </div>
                  <button 
                    class="btn-secondary" 
                    (click)="deletePayment(paiement.id!)"
                    [disabled]="isLoadingPayment()"
                    (mouseenter)="onDeleteButtonHover($event)"
                    (mouseleave)="onDeleteButtonLeave($event)"
                    style="padding: 10px 14px; font-size: 16px; min-width: auto; background: rgba(248, 113, 113, 0.1); border: 1px solid rgba(248, 113, 113, 0.3); color: #fca5a5; border-radius: 8px; transition: all 0.2s; flex-shrink: 0;"
                    title="Supprimer ce paiement">
                    ×
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Section Conditions -->
          <div class="detail-section">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <h3>Conditions de paiement et de livraison</h3>
              <button *ngIf="invoice.etat !== 'publie'" class="btn" (click)="showAddConditionForm = !showAddConditionForm" style="min-width: 150px; padding: 10px 20px; font-weight: 600;">
                {{ showAddConditionForm ? 'Annuler' : '+ Ajouter condition' }}
              </button>
            </div>
            
            <!-- Formulaire d'ajout de condition -->
            <div *ngIf="showAddConditionForm" class="info-card" style="margin-bottom: 16px; padding: 20px; background: #1a1a1a; border: 2px solid #333; border-radius: 8px;">
              <div class="form-group">
                <label style="display: block; font-size: 14px; font-weight: 600; color: #ccc; margin-bottom: 8px;">
                  Description de la condition
                </label>
                <textarea 
                  [(ngModel)]="newConditionDescription" 
                  placeholder="Ex: Paiement à 30 jours fin de mois. Escompte de 2% pour paiement anticipé."
                  rows="3"
                  style="width: 100%; padding: 12px; border: 2px solid #444; border-radius: 6px; background: #2a2a2a; color: #fff; font-size: 14px; font-family: inherit; resize: vertical;"
                ></textarea>
              </div>
              <div style="display: flex; gap: 12px; margin-top: 16px;">
                <button 
                  class="btn" 
                  (click)="addCondition()" 
                  [disabled]="!newConditionDescription || newConditionDescription.trim().length === 0 || isLoadingCondition"
                  style="min-width: 120px; padding: 12px 24px; font-weight: 600; background: #fff; color: #1a1a1a;">
                  <span *ngIf="!isLoadingCondition">Enregistrer</span>
                  <span *ngIf="isLoadingCondition">Enregistrement...</span>
                </button>
                <button 
                  class="btn-secondary" 
                  (click)="cancelAddCondition()"
                  style="min-width: 120px; padding: 12px 24px; font-weight: 600;">
                  Annuler
                </button>
              </div>
            </div>

            <!-- Liste des conditions -->
            <div class="info-card">
              <div *ngIf="conditions.length === 0 && !isLoadingCondition" class="info-row">
                <span class="label" style="color: var(--muted); font-style: italic;">Aucune condition définie</span>
              </div>
              <div *ngIf="isLoadingCondition" class="info-row">
                <span class="label" style="color: var(--muted); font-style: italic;">Chargement...</span>
              </div>
              <div *ngFor="let condition of conditions; trackBy: trackByConditionId" class="info-row" style="padding: 16px; border-bottom: 1px solid #333; margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
                  <p style="margin: 0; color: #fff; font-size: 14px; line-height: 1.6; flex: 1; white-space: pre-wrap;">{{ condition.description }}</p>
                  <button 
                    *ngIf="invoice.etat !== 'publie'"
                    class="btn-secondary" 
                    (click)="deleteCondition(condition.id)"
                    style="padding: 6px 12px; font-size: 12px; min-width: auto;"
                    title="Supprimer cette condition">
                    ×
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h3>Lignes ({{ (invoice.factureArticles || invoice.products || []).length }} articles)</h3>
            <div class="info-card">
              <div *ngIf="(invoice.factureArticles || invoice.products || []).length === 0" class="info-row">
                <span class="label" style="color: var(--muted); font-style: italic;">Aucune ligne de facture</span>
              </div>
              <div class="info-row" *ngFor="let a of invoice.factureArticles || invoice.products; trackBy: trackByFactureArticleId">
                <span class="label">{{ a.description || a.nom || 'Ligne' }}</span>
                <span class="value">{{ formatQty(a.quantite || a.qty) }} × {{ formatCurrency(a.prix_unitaire || a.unitPrice || a.prix || 0) }} (TVA: {{ a.tva || 20 }}%)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Mode édition avec preview à côté -->
        <div *ngIf="editMode()" class="edit-content" style="display:grid;grid-template-columns:1fr 400px;gap:24px;align-items:start;">
          <div class="edit-form-section" style="display:flex;flex-direction:column;gap:24px;">
            <!-- Informations Émetteur (Client) -->
            <div class="detail-section">
              <h3>Émetteur (Votre entreprise)</h3>
              <div class="info-card">
                <div class="form-grid">
                  <div class="form-field">
                    <label>Nom <span style="color: #ff4444;">*</span></label>
                    <input type="text" [(ngModel)]="editModel.client_nom" (ngModelChange)="onClientChange()" placeholder="Nom de l'entreprise" />
                  </div>
                  <div class="form-field">
                    <label>SIRET</label>
                    <input type="text" [(ngModel)]="editModel.client_siret" (blur)="onClientSiretBlur()" (ngModelChange)="onClientSiretChange()" placeholder="12345678901234" maxlength="14" />
                    <small>Saisissez le SIRET pour auto-remplir</small>
                    <div *ngIf="clientSiretMessage" class="lookup-message" [class.success]="clientSiretMessage.includes('✅')" [class.error]="clientSiretMessage.includes('⚠️') || clientSiretMessage.includes('introuvable')">
                      {{ clientSiretMessage }}
                    </div>
                  </div>
                  <div class="form-field" style="grid-column: 1 / -1;">
                    <label>Raison sociale</label>
                    <input type="text" [(ngModel)]="editModel.client_raison_sociale" (ngModelChange)="onClientChange()" placeholder="Raison sociale" />
                  </div>
                  <div class="form-field" style="grid-column: 1 / -1;">
                    <label>Adresse ligne 1</label>
                    <input type="text" [(ngModel)]="editModel.client_adresse_ligne1" (ngModelChange)="onClientChange()" placeholder="Numéro et nom de rue" />
                  </div>
                  <div class="form-field" style="grid-column: 1 / -1;">
                    <label>Adresse ligne 2 (optionnel)</label>
                    <input type="text" [(ngModel)]="editModel.client_adresse_ligne2" (ngModelChange)="onClientChange()" placeholder="Complément d'adresse" />
                  </div>
                  <div class="form-field">
                    <label>Code postal</label>
                    <input type="text" [(ngModel)]="editModel.client_code_postal" (ngModelChange)="onClientChange()" placeholder="75001" />
                  </div>
                  <div class="form-field">
                    <label>Ville</label>
                    <input type="text" [(ngModel)]="editModel.client_ville" (ngModelChange)="onClientChange()" placeholder="Paris" />
                  </div>
                  <div class="form-field">
                    <label>Pays</label>
                    <input type="text" [(ngModel)]="editModel.client_pays" (ngModelChange)="onClientChange()" placeholder="France" />
                  </div>
                  <div class="form-field">
                    <label>Email</label>
                    <input type="email" [(ngModel)]="editModel.client_email" (ngModelChange)="onClientChange()" placeholder="contact@entreprise.fr" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Informations Destinataire (Compte) -->
            <div class="detail-section">
              <h3>Destinataire (Client facturé)</h3>
              <div class="info-card">
                <div class="form-grid">
                  <div class="form-field">
                    <label>Destinataire / Nom <span style="color: #ff4444;">*</span></label>
                    <input type="text" [(ngModel)]="editModel.compte_destinataire" (ngModelChange)="onCompteChange()" placeholder="Nom du destinataire" />
                  </div>
                  <div class="form-field">
                    <label>SIRET</label>
                    <input type="text" [(ngModel)]="editModel.compte_siret" (blur)="onCompteSiretBlur()" (ngModelChange)="onCompteSiretChange()" placeholder="12345678901234" maxlength="14" />
                    <small>Saisissez le SIRET pour auto-remplir</small>
                    <div *ngIf="compteSiretMessage" class="lookup-message" [class.success]="compteSiretMessage.includes('✅')" [class.error]="compteSiretMessage.includes('⚠️') || compteSiretMessage.includes('introuvable')">
                      {{ compteSiretMessage }}
                    </div>
                  </div>
                  <div class="form-field">
                    <label>Raison sociale</label>
                    <input type="text" [(ngModel)]="editModel.compte_raison_sociale" (ngModelChange)="onCompteChange()" placeholder="Raison sociale" />
                  </div>
                  <div class="form-field" style="grid-column: 1 / -1;">
                    <label>Adresse ligne 1</label>
                    <input type="text" [(ngModel)]="editModel.compte_adresse_ligne1" (ngModelChange)="onCompteChange()" placeholder="Numéro et nom de rue" />
                  </div>
                  <div class="form-field" style="grid-column: 1 / -1;">
                    <label>Adresse ligne 2 (optionnel)</label>
                    <input type="text" [(ngModel)]="editModel.compte_adresse_ligne2" (ngModelChange)="onCompteChange()" placeholder="Complément d'adresse" />
                  </div>
                  <div class="form-field">
                    <label>Code postal</label>
                    <input type="text" [(ngModel)]="editModel.compte_code_postal" (ngModelChange)="onCompteChange()" placeholder="75001" />
                  </div>
                  <div class="form-field">
                    <label>Ville</label>
                    <input type="text" [(ngModel)]="editModel.compte_ville" (ngModelChange)="onCompteChange()" placeholder="Paris" />
                  </div>
                  <div class="form-field">
                    <label>Pays</label>
                    <input type="text" [(ngModel)]="editModel.compte_pays" (ngModelChange)="onCompteChange()" placeholder="France" />
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-section" style="margin-bottom: 24px;">
              <h3 style="color: #ffffff;">Détails financiers</h3>
              <div class="totals-card" style="padding: 20px; background: #1a1a1a; border: 2px solid #333333; border-radius: 8px; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);">
                <div class="total-row" style="padding: 14px 0; border-bottom: 1px solid #333333;">
                  <span class="label" style="font-size: 16px; font-weight: 600; color: #cccccc;">Sous-total HT:</span>
                  <span class="value" style="font-size: 17px; font-weight: 600; color: #ffffff;">{{ formatCurrency(editModel.total_ht || 0) }}</span>
                </div>
                <div class="total-row" style="padding: 14px 0; border-bottom: 1px solid #333333;">
                  <span class="label" style="font-size: 16px; font-weight: 600; color: #cccccc;">TVA:</span>
                  <span class="value" style="font-size: 17px; font-weight: 600; color: #ffffff;">{{ formatCurrency(editModel.total_tva || 0) }}</span>
                </div>
                <div class="total-row final" style="padding: 16px 0; border-top: 2px solid #ffffff; margin-top: 12px; padding-top: 18px;">
                  <span class="label" style="font-size: 18px; font-weight: 700; color: #ffffff;">Total TTC:</span>
                  <span class="value" style="font-size: 20px; font-weight: 700; color: #ffffff;">{{ formatCurrency(editModel.total_ttc || 0) }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section" style="margin-bottom: 20px;">
              <h3 style="margin-bottom: 20px; font-size: 22px; font-weight: 700; color: #ffffff;">Lignes de facture</h3>
              <div class="info-card" style="background: #1a1a1a; padding: 20px; border-radius: 8px; border: 2px solid #333333;">
                <div class="line-item-header">
                  <span class="col-desc">Description</span>
                  <span class="col-qty">Qté</span>
                  <span class="col-price">Prix Unit.</span>
                  <span class="col-tva">TVA %</span>
                  <span class="col-total">Total HT</span>
                  <span class="col-actions"></span>
                </div>
                <div *ngFor="let p of editModel.products; let i = index; trackBy: trackByProductId" class="line-item-row">
                  <input class="col-desc" [(ngModel)]="editModel.products[i].description" (ngModelChange)="onProductChange(i)" placeholder="Description de l'article" />
                  <input class="col-qty" type="number" min="0" step="0.01" [(ngModel)]="editModel.products[i].quantite" (ngModelChange)="onProductChange(i)" placeholder="Qté" />
                  <input class="col-price" type="number" step="0.01" min="0" [(ngModel)]="editModel.products[i].prix_unitaire" (ngModelChange)="onProductChange(i)" placeholder="0.00" />
                  <input class="col-tva" type="number" min="0" max="100" [(ngModel)]="editModel.products[i].tva" (ngModelChange)="onProductChange(i)" placeholder="20" />
                  <span class="col-total">{{ formatCurrency(calculateLineTotal(p)) }}</span>
                  <button class="col-actions btn-secondary" (click)="removeLine(i)" title="Supprimer cette ligne">×</button>
                </div>
                <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #333333;">
                  <button class="btn btn-add-line" (click)="addLine()" style="width:100%; padding: 18px 24px; font-size: 17px; font-weight: 700; min-height: 56px; background: #ffffff; color: #1a1a1a; border: 2px solid #555555; border-radius: 8px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4); transition: all 0.2s; cursor: pointer;">
                    + Ajouter une ligne
                  </button>
                </div>
              </div>
            </div>

            <div class="detail-section" *ngIf="invoice.moyen_paiement || invoice.payment" style="margin-bottom: 24px;">
              <h3 style="color: #ffffff;">Informations de paiement</h3>
              <div class="info-card" style="padding: 20px; background: #1a1a1a; border: 2px solid #333333; border-radius: 8px; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);">
                <div class="info-row">
                  <span class="label" style="font-size: 16px; font-weight: 600; color: #cccccc;">Moyen de paiement:</span>
                  <input class="value" style="flex: 1; max-width: 500px; padding: 0 8px; border: 2px solid #444444; border-radius: 6px; background: #2a2a2a; color: #ffffff; font-size: 16px; font-weight: 500; min-height: 52px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5); transition: all 0.2s;" [(ngModel)]="editModel.moyen_paiement" (ngModelChange)="onPaymentChange()" placeholder="Moyen de paiement" />
                </div>
              </div>
            </div>
          </div>

          <div class="preview-section">
            <div class="preview-sticky">
              <h3 class="preview-title">Aperçu en temps réel</h3>
              <invoice-preview></invoice-preview>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="!isLoading() && !invoice && errorMessage()" class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Erreur</h3>
        <p class="error-text">{{ errorMessage() }}</p>
        <button class="btn-secondary" (click)="goBack()">Retour à la liste</button>
      </div>
    </div>
  `,
  styles: [`
    .detail-container {
      max-width: 100%;
      margin: 0 auto;
      padding: 32px 24px;
      min-height: 100vh;
      overflow-x: hidden;
      box-sizing: border-box;
    }

    .loading-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 24px;
      text-align: center;
    }

    .error-icon {
      font-size: 64px;
      margin-bottom: 24px;
    }

    .error-state h3 {
      margin: 0 0 16px 0;
      font-size: 24px;
      font-weight: 600;
      color: var(--accent);
    }

    .error-text {
      color: var(--danger);
      margin-bottom: 24px;
      font-size: 14px;
    }

    .invoice-detail {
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

    @keyframes shake {
      0%, 100% {
        transform: translateX(0);
      }
      10%, 30%, 50%, 70%, 90% {
        transform: translateX(-5px);
      }
      20%, 40%, 60%, 80% {
        transform: translateX(5px);
      }
    }

    .detail-header {
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 2px solid var(--border);
    }

    .header-left {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .btn-back {
      align-self: flex-start;
      background: transparent;
      border: none;
      color: var(--muted);
      padding: 8px 0;
      font-size: 14px;
      cursor: pointer;
      transition: color 0.2s ease;
    }

    .btn-back:hover {
      color: var(--accent);
    }

    .detail-header h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      color: var(--accent);
    }

    .invoice-meta {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }

    .meta-badge {
      padding: 6px 12px;
      border-radius: var(--radius);
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .meta-badge.type-facture {
      background: rgba(255, 255, 255, 0.1);
      color: var(--accent);
      border: 1px solid var(--border);
    }

    .meta-badge.type-avoir {
      background: rgba(68, 255, 68, 0.1);
      color: var(--success);
      border: 1px solid var(--success);
    }

    .meta-date {
      color: var(--muted);
      font-size: 14px;
    }

    .detail-content {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    /* Layout pour mode édition avec preview */
    .edit-content {
      display: flex;
      gap: 16px;
      padding: 24px 0;
      align-items: start;
      margin-top: 24px;
      max-width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
    }

    .edit-form-section {
      flex: 0 1 auto;
      min-width: 0;
      max-width: calc(100vw - 650px);
      display: flex;
      flex-direction: column;
      gap: 20px;
      background: transparent;
      padding: 0 8px 0 0;
      overflow-x: hidden;
      box-sizing: border-box;
    }
    
    .edit-form-section .detail-section {
      margin-bottom: 20px;
    }
    
    .edit-form-section .info-card {
      padding: 20px;
      background: #1a1a1a;
      border: 2px solid #333333;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }
    
    .edit-form-section .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }
    
    @media (min-width: 768px) {
      .edit-form-section .form-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    .edit-form-section .form-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .edit-form-section label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #cccccc;
      margin-bottom: 6px;
    }
    
    .edit-form-section input[type="text"],
    .edit-form-section input[type="email"],
    .edit-form-section input[type="number"] {
      width: 100%;
      padding: 12px 16px;
      background: #2a2a2a;
      border: 1px solid #444444;
      border-radius: 6px;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.2s ease;
      box-sizing: border-box;
    }
    
    .edit-form-section input[type="text"]:focus,
    .edit-form-section input[type="email"]:focus,
    .edit-form-section input[type="number"]:focus {
      outline: none;
      border-color: #ffffff;
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
    }
    
    .edit-form-section input[type="text"]:hover,
    .edit-form-section input[type="email"]:hover,
    .edit-form-section input[type="number"]:hover {
      border-color: #3a3a3a;
    }
    
    .edit-form-section input::placeholder {
      color: #666666;
    }
    
    .edit-form-section small {
      font-size: 12px;
      color: #888888;
      margin-top: 4px;
      display: block;
    }
    
    .edit-form-section h3 {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
      color: #ffffff;
      padding-bottom: 12px;
      border-bottom: 2px solid #333333;
    }

    .preview-section {
      width: 605px;
      flex-shrink: 0;
      min-width: 0;
      position: sticky;
      top: 32px;
      height: fit-content;
      margin-left: -200px;
    }

    .preview-sticky {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
      max-height: calc(100vh - 100px);
      overflow-y: auto;
      overflow-x: hidden;
      width: 100%;
      box-sizing: border-box;
      transition: all 0.3s ease;
    }
    
    .preview-sticky:hover {
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .preview-sticky::-webkit-scrollbar {
      width: 6px;
    }
    
    .preview-sticky::-webkit-scrollbar-track {
      background: #f5f5f5;
      border-radius: 3px;
    }
    
    .preview-sticky::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }
    
    .preview-sticky::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }

    .preview-title {
      margin: 0 0 24px 0;
      font-size: 16px;
      font-weight: 700;
      color: #1e293b;
      padding-bottom: 16px;
      border-bottom: 2px solid #e2e8f0;
      text-transform: uppercase;
      letter-spacing: 1px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
 

    /* Styles pour le tableau des lignes en mode édition */
     .line-item-header,
 .line-item-row {
   display: grid;
   grid-template-columns:
     2.2fr   /* Description */
     0.9fr   /* Quantité */
     1.4fr   /* Prix */
     0.9fr   /* TVA */
     1.4fr   /* Total */
     0.6fr   /* Actions */;
   gap: 12px;
   align-items: center;
 }

    .line-item-header {
      display: grid;
      grid-template-columns:
        2.2fr   /* Description */
        0.9fr   /* Quantité */
        1.4fr   /* Prix */
        0.9fr   /* TVA */
        1.4fr   /* Total */
        0.6fr   /* Actions */;
      gap: 12px;
      font-weight: 700;
      color: #ffffff;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      padding: 18px 20px;
      border-bottom: 2px solid #555555;
      margin-bottom: 16px;
      background: #2a2a2a;
      border-radius: 8px;
      border: 2px solid #333333;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      align-items: center;
    }

    .line-item-row:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px rgba(var(--accent-rgb), 0.15);
}

    .line-item-row {
      padding: 16px;
      background: #1a1a1a;
      border-radius: 8px;
      margin-bottom: 10px;
      border: 2px solid #333333;
      transition: all 0.2s ease;
      min-height: 60px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      align-items: center;
    }

    .line-item-row:hover {
      border-color: var(--accent);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .line-item-row:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }

    .line-item-row input {
      width: 100%;
      padding: 0 12px;
      border: 2px solid #444444;
      border-radius: 6px;
      background: #2a2a2a;
      color: #ffffff;
      font-size: 15px;
      font-weight: 500;
      transition: all 0.2s ease;
      min-width: 0;
      line-height: 1.6;
      min-height: 48px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
      text-align: left;
    }
    
    .line-item-row .col-qty input,
    .line-item-row .col-price input,
    .line-item-row .col-tva input {
      text-align: right;
      font-variant-numeric: tabular-nums;
    }

    .line-item-row input::placeholder {
      color: #888888;
      opacity: 0.8;
      font-size: 15px;
    }

    .line-item-row input:focus {
      outline: none;
      border-color: #ffffff;
      border-width: 2px;
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2), 0 2px 8px rgba(0, 0, 0, 0.4);
      background: #333333;
      transform: translateY(-1px);
    }
    
    .line-item-row input:hover {
      border-color: #666666;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
      background: #2f2f2f;
    }

    .line-item-row input[type="number"] {
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-size: 16px;
      font-weight: 600;
      color: #ffffff;
      padding-right: 12px;
    }

    .line-item-row .col-desc input {
      min-width: 0;
      width: 100%;
      font-size: 15px;
      font-weight: 500;
      color: #ffffff;
      letter-spacing: 0.2px;
      padding: 0 12px;
      min-height: 48px;
    }

    .line-item-row .col-qty input,
    .line-item-row .col-price input,
    .line-item-row .col-tva input {
      min-width: 0;
      width: 100%;
      font-size: 16px;
      font-weight: 600;
      padding: 0 12px;
      min-height: 48px;
    }
    
    .line-item-row .col-total {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      text-align: right;
      padding: 0 8px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      font-variant-numeric: tabular-nums;
    }

    .line-item-row .col-qty input,
    .line-item-row .col-price input,
    .line-item-row .col-tva input {
      font-size: 15px;
      font-weight: 600;
      min-width: 0;
      width: 100%;
    }

    .line-item-row .col-total {
      text-align: right;
      font-weight: 700;
      color: #ffffff;
      font-size: 18px;
      font-variant-numeric: tabular-nums;
      padding: 0 8px;
      min-height: 52px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      background: #333333;
      border-radius: 6px;
      border: 2px solid #555555;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
    }

    .line-item-row .col-actions {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .line-item-row .btn-secondary {
      padding: 0 8px;
      font-size: 18px;
      border-radius: 6px;
      transition: all 0.2s ease;
      min-width: 48px;
      min-height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      background: #444444;
      color: #ffffff;
      border: 2px solid #666666;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
    }

    .line-item-row .btn-secondary:hover {
      background: #dc3545;
      color: #ffffff;
      border-color: #dc3545;
      transform: scale(1.05);
      box-shadow: 0 4px 8px rgba(220, 53, 69, 0.5);
    }

    @media (max-width: 900px) {
  .line-item-header {
    display: none;
  }

  .line-item-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .line-item-row input,
  .line-item-row .col-total {
    width: 100%;
  }

  .line-item-row .col-actions {
    justify-content: flex-end;
  }
}

    @media (max-width: 1400px) {
      .preview-section {
        width: 520px;
      }
      
      .edit-form-section {
        max-width: calc(100vw - 560px);
      }
    }
    
    @media (max-width: 1300px) {
      .edit-form-section {
        max-width: calc(100vw - 540px);
      }
    }

    @media (max-width: 1200px) {
      .edit-content {
        flex-direction: column;
        gap: 32px;
      }

      .preview-section {
        width: 100%;
        position: relative;
        top: 0;
        order: -1;
      }
      
      .edit-form-section {
        max-width: 100%;
      }
      
      .preview-sticky {
        max-height: none;
      }
    }
    
    @media (max-width: 992px) {
      .edit-content {
        gap: 24px;
      }
      
      .preview-sticky {
        padding: 20px;
        border-radius: 12px;
      }
      
      .preview-title {
        font-size: 14px;
        margin-bottom: 20px;
        padding-bottom: 12px;
      }
    }
    
    @media (max-width: 768px) {
      .preview-sticky {
        padding: 16px;
        border-radius: 10px;
      }
      
      .preview-title {
        font-size: 13px;
        margin-bottom: 16px;
        padding-bottom: 10px;
      }
    }

    .detail-section h3 {
      margin: 0 0 20px 0;
      font-size: 22px;
      font-weight: 700;
      color: var(--accent);
      padding-bottom: 10px;
      border-bottom: 3px solid var(--accent);
    }

    .edit-form-section .detail-section {
      margin-bottom: 24px;
    }

    .edit-form-section .info-card,
    .edit-form-section .totals-card {
      padding: 20px;
      margin-bottom: 0;
      background: #1a1a1a;
      border: 2px solid #333333;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }

    /* Styles globaux pour tous les inputs en mode édition */
    .edit-form-section input[type="text"],
    .edit-form-section input[type="number"] {
      transition: all 0.2s ease;
    }

    .edit-form-section input[type="text"]:focus,
    .edit-form-section input[type="number"]:focus {
      outline: none;
      border-color: #ffffff !important;
      border-width: 2px !important;
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2), 0 2px 8px rgba(0, 0, 0, 0.4) !important;
      transform: translateY(-1px);
    }

    .edit-form-section input[type="text"]:hover,
    .edit-form-section input[type="number"]:hover {
      border-color: #666666 !important;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4) !important;
      background: #2f2f2f !important;
    }

    .btn-add-line:hover {
      background: #f0f0f0 !important;
      border-color: #ffffff !important;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5) !important;
    }

    .btn-add-line:active {
      transform: translateY(0);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4) !important;
    }

    .info-card,
    .totals-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 32px;
      box-shadow: var(--shadow-sm);
      transition: all 0.2s ease;
    }

    .info-card:hover,
    .totals-card:hover {
      box-shadow: var(--shadow-md);
    }

    .info-row,
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid var(--border-light);
    }

    .info-row:last-child,
    .total-row:last-child {
      border-bottom: none;
    }

    .info-row .label,
    .total-row .label {
      color: var(--muted);
      font-weight: 500;
      font-size: 14px;
    }

    .info-row .value,
    .total-row .value {
      color: var(--accent);
      font-weight: 500;
      font-size: 14px;
      text-align: right;
    }

    .total-row.final {
      padding-top: 16px;
      margin-top: 8px;
      border-top: 2px solid var(--border);
      border-bottom: none;
    }

    .total-row.final .label,
    .total-row.final .value {
      font-size: 18px;
      font-weight: 700;
    }

    @media (max-width: 768px) {
      .detail-container {
        padding: 16px;
      }

      .detail-header h1 {
        font-size: 24px;
      }
    }
  `]
})
export class InvoiceDetailComponent implements OnInit {
  invoice: any = null;
  isLoading = signal(true);
  errorMessage = signal('');
  editMode = signal(false);
  editModel: any = null;
  clientSiretMessage = '';
  compteSiretMessage = '';
  
  // Variables pour les conditions
  conditions: any[] = [];
  showAddConditionForm = false;
  newConditionDescription = '';
  isLoadingCondition = false;
  
  // Variables pour les paiements
  paymentInfo = signal<PaymentInfo | null>(null);
  showAddPaymentForm = false;
  isLoadingPayment = signal(false);
  isLoadingPaymentInfo = signal(false);
  newPayment: CreatePaymentDto = {
    factureId: 0,
    date: new Date().toISOString().split('T')[0],
    moyen: 'virement',
    montant: 0,
    reference: ''
  };
  today = new Date().toISOString().split('T')[0];
  
  constructor(
    private route: ActivatedRoute,
    private svc: InvoiceService,
    private router: Router,
    private siretService: SiretService,
    private http: HttpClient,
    private location: Location,
    private cdr: ChangeDetectorRef,
    private paymentService: PaymentService
  ) {
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('[INIT] ✅ Initialisation du composant avec ID:', id);
    if (!id) {
      console.error('[INIT] ❌ ID de facture manquant');
      this.errorMessage.set('ID de facture manquant');
      this.isLoading.set(false);
      return;
    }
    await this.loadInvoiceData(id);
  }

  async loadInvoiceData(id: string) {
    this.isLoading.set(true);
    this.errorMessage.set('');
    try {
      console.log('[LOAD] 📥 Chargement de la facture depuis le serveur...');
      this.invoice = await this.svc.findById(id);
      console.log('[LOAD] ✅ Facture chargée:', {
        id: this.invoice?.id,
        numero: this.invoice?.numero_facture,
        etat: this.invoice?.etat,
        nbArticles: (this.invoice?.factureArticles || []).length
      });
      
      // Normaliser noms de propriétés possibles pour les lignes d'articles
      if (this.invoice) {
        if (!this.invoice.factureArticles) {
          // backend may return `articles` or `items` — normalize to `factureArticles`
          this.invoice.factureArticles = this.invoice.articles || this.invoice.items || this.invoice.lines || [];
          console.log('[LOAD] 🔄 Normalisation des articles depuis autres propriétés:', this.invoice.factureArticles.length, 'lignes');
        }
        
        // Charger les conditions de la facture (après avoir chargé la facture)
        if (this.invoice?.id) {
          console.log('[LOAD] 📋 Chargement des conditions pour facture ID:', this.invoice.id);
          await this.loadConditions();
          
          // Charger les informations de paiement si la facture est publiée
          if (this.invoice.etat === 'publie') {
            console.log('[LOAD] 💰 Chargement des informations de paiement pour facture ID:', this.invoice.id);
            await this.loadPaymentInfo();
          }
        }
        
        // Normaliser chaque ligne pour s'assurer que toutes les propriétés sont présentes
        if (Array.isArray(this.invoice.factureArticles)) {
          this.invoice.factureArticles = this.invoice.factureArticles.map((a: any) => ({
            ...a,
            id: a.id || a.factureArticleId || `fa-${Date.now()}-${Math.random()}`,
            factureArticleId: a.id || a.factureArticleId,
            description: a.description || a.nom || '',
            quantite: Number(a.quantite || a.qty || 1),
            prix_unitaire: Number(a.prix_unitaire || a.unitPrice || 0),
            tva: Number(a.tva || 20),
            articleId: (a as any).article?.id ? Number((a as any).article.id) : ((a as any).articleId ? Number((a as any).articleId) : undefined)
          }));
          console.log('[LOAD] ✅ Lignes normalisées:', this.invoice.factureArticles.map((a: any) => ({
            id: a.id,
            factureArticleId: a.factureArticleId,
            description: a.description,
            quantite: a.quantite,
            prix_unitaire: a.prix_unitaire
          })));
        }
        
        // push invoice data into shared InvoiceService so other components (preview) show correct values
        const svcProducts = (this.invoice.factureArticles || this.invoice.products || []).map((a: any, idx: number) => ({
          id: String((a as any).article?.id || (a as any).id || `srv-${idx}`),
          articleId: (a as any).article?.id ? Number((a as any).article.id) : ((a as any).articleId ? Number((a as any).articleId) : undefined),
          description: a.description || a.nom || '',
          qty: Number(a.quantite || a.qty || 1),
          unitPrice: Number(a.prix_unitaire || a.unitPrice || 0),
          unite: (a as any).article?.unite || (a as any).unite || 'unité',
          tva: Number(a.tva || 20)
        }));
        console.log('[LOAD] 📦 Produits normalisés pour le service:', svcProducts.length, 'produits');
        this.svc.setProducts(svcProducts);
        this.svc.setCustomer({
          name: this.invoice.client?.nom || this.invoice.client?.name || '',
          destinataire_facture: this.invoice.compte?.destinataire_facture || ''
        });
        this.svc.recalcTotals();
        console.log('[LOAD] ✅ Service mis à jour avec les données de la facture');
      }
      
      if (!this.invoice) {
        console.error('[LOAD] ❌ Aucune facture trouvée avec l\'ID', id);
        this.errorMessage.set(`Aucune facture trouvée avec l'ID ${id}`);
      }
    } catch (e: any) {
      console.error('[LOAD] ❌ Erreur lors du chargement:', e);
      const errorMsg = e?.message || String(e);
      this.errorMessage.set(errorMsg.includes('401') || errorMsg.includes('Unauthorized')
        ? 'Vous devez être connecté pour voir les détails de la facture. Veuillez vous connecter.'
        : `Impossible de charger la facture: ${errorMsg}`);
    } finally {
      this.isLoading.set(false);
      console.log('[LOAD] ✅ Chargement terminé');
    }
  }

  goBack() {
    this.location.back();
  }

  async onFinalize() {
    if (!this.invoice?.id) return;
    this.isLoading.set(true);
    this.errorMessage.set('');
    try {
      const updatedInvoice = await this.svc.finalizeInvoice(this.invoice.id);
      this.invoice = updatedInvoice;
    } catch (e: any) {
      this.errorMessage.set(`Erreur lors de la finalisation: ${e.message}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onPublish() {
    if (!this.invoice?.id) return;
    this.isLoading.set(true);
    this.errorMessage.set('');
    try {
      const updatedInvoice = await this.svc.publishInvoice(this.invoice.id);
      this.invoice = updatedInvoice;
    } catch (e: any) {
      this.errorMessage.set(`Erreur lors de la publication: ${e.message}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onDownloadPdf() {
    if (!this.invoice?.id) return;
    try {
      const blob = await this.svc.downloadPdf(this.invoice.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `facture-${this.invoice.numero_facture || this.invoice.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (e: any) {
      this.errorMessage.set(`Erreur lors du téléchargement du PDF: ${e.message}`);
    }
  }

  startEdit() {
    console.log('[EDIT] 🖊️ Début de l\'édition de la facture');
    if (!this.invoice) {
      console.error('[EDIT] ❌ Pas de facture à éditer');
      return;
    }
    
    console.log('[EDIT] 📋 Initialisation du modèle d\'édition avec', (this.invoice.factureArticles || []).length, 'lignes');
    const client = this.invoice.client || {};
    const compte = this.invoice.compte || {};
    
    this.editModel = {
      // Client (Émetteur)
      client_nom: client.nom || client.name || '',
      client_siret: client.siret || '',
      client_raison_sociale: client.raison_sociale || '',
      client_adresse_ligne1: client.adresse_ligne1 || '',
      client_adresse_ligne2: client.adresse_ligne2 || '',
      client_code_postal: client.code_postal || '',
      client_ville: client.ville || '',
      client_pays: client.pays || 'France',
      client_email: client.email || '',
      // Compte (Destinataire)
      compte_destinataire: compte.destinataire_facture || '',
      compte_siret: compte.siret || '',
      compte_raison_sociale: compte.raison_sociale || '',
      compte_adresse_ligne1: compte.adresse_ligne1 || '',
      compte_adresse_ligne2: compte.adresse_ligne2 || '',
      compte_code_postal: compte.code_postal || '',
      compte_ville: compte.ville || '',
      compte_pays: compte.pays || 'France',
      // Totaux et paiement
      total_ht: parseFloat(this.invoice.total_ht) || this.invoice.subtotal || 0,
      total_tva: parseFloat(this.invoice.total_tva) || this.invoice.tax || 0,
      total_ttc: parseFloat(this.invoice.total_ttc) || this.invoice.total || 0,
      moyen_paiement: this.invoice.moyen_paiement || this.invoice.payment || '',
      // Ancien champ pour compatibilité
      clientName: compte.destinataire_facture || client.nom || client.name || ''
    };
    
    // prepare editable product lines - conserver articleId pour modification
    const lines = (this.invoice.factureArticles && Array.isArray(this.invoice.factureArticles) && this.invoice.factureArticles.length)
      ? this.invoice.factureArticles.map((a: any, idx: number) => ({
          id: String((a as any).article?.id || (a as any).id || `srv-${idx}`),
          factureArticleId: (a as any).id, // ID de la ligne facture_article
          description: a.description || '',
          quantite: parseFloat(a.quantite) || 1,
          prix_unitaire: parseFloat(a.prix_unitaire) || parseFloat((a as any).unitPrice) || 0,
          tva: parseFloat(a.tva) || 20,
          unite: (a as any).article?.unite || (a as any).unite || 'unité',
          articleId: (a as any).article?.id ? Number((a as any).article.id) : ((a as any).articleId ? Number((a as any).articleId) : undefined),
        }))
      : (this.invoice.products || []).map((p: any) => ({
          description: p.description || '',
          quantite: parseFloat(p.qty) || parseFloat(p.quantity) || 1,
          prix_unitaire: parseFloat(p.unitPrice) || parseFloat(p.prix_unitaire) || 0,
          tva: parseFloat((p as any).tva) || 20,
          unite: (p as any).unite || 'unité',
          articleId: (p as any).articleId ? Number((p as any).articleId) : undefined,
        }));
    
    this.editModel.products = lines;
    console.log('[EDIT] ✅ Lignes préparées:', lines.map((l: any) => ({
      factureArticleId: l.factureArticleId,
      articleId: l.articleId,
      description: l.description,
      quantite: l.quantite,
      prix: l.prix_unitaire
    })));
    
    this.recalcEditTotals();
    
    // push editable lines into shared InvoiceService so preview and totals update live
    const svcProducts = (this.editModel.products || []).map((p: any, idx: number) => ({
      id: p.articleId ? String(p.articleId) : (p.id || `tmp-${idx}`),
      articleId: p.articleId ? Number(p.articleId) : undefined,
      description: p.description || '',
      qty: Number(p.quantite || p.qty || 1),
      unitPrice: Number(p.prix_unitaire || p.unitPrice || 0),
      unite: p.unite || 'unité',
      tva: Number(p.tva || 20)
    }));
    console.log('[EDIT] 📦 Mise à jour du service avec', svcProducts.length, 'produits pour le preview');
    this.svc.setProducts(svcProducts);
    
    // set customer for preview - Utiliser les données de editModel
    this.svc.setCustomer({
      // Informations émetteur (client)
      name: this.editModel.client_nom || this.invoice.client?.nom || this.invoice.client?.name || '',
      siret: this.editModel.client_siret || this.invoice.client?.siret || '',
      raison_sociale: this.editModel.client_raison_sociale || this.invoice.client?.raison_sociale || '',
      adresse_ligne1: this.editModel.client_adresse_ligne1 || this.invoice.client?.adresse_ligne1 || '',
      adresse_ligne2: this.editModel.client_adresse_ligne2 || this.invoice.client?.adresse_ligne2 || '',
      code_postal: this.editModel.client_code_postal || this.invoice.client?.code_postal || '',
      ville: this.editModel.client_ville || this.invoice.client?.ville || '',
      pays: this.editModel.client_pays || this.invoice.client?.pays || 'France',
      email: this.editModel.client_email || this.invoice.client?.email || '',
      // Informations destinataire (compte)
      destinataire_facture: this.editModel.compte_destinataire || this.invoice.compte?.destinataire_facture || '',
      compte_siret: this.editModel.compte_siret || this.invoice.compte?.siret || '',
      compte_raison_sociale: this.editModel.compte_raison_sociale || this.invoice.compte?.raison_sociale || '',
      compte_adresse_ligne1: this.editModel.compte_adresse_ligne1 || this.invoice.compte?.adresse_ligne1 || '',
      compte_adresse_ligne2: this.editModel.compte_adresse_ligne2 || this.invoice.compte?.adresse_ligne2 || '',
      compte_code_postal: this.editModel.compte_code_postal || this.invoice.compte?.code_postal || '',
      compte_ville: this.editModel.compte_ville || this.invoice.compte?.ville || '',
      compte_pays: this.editModel.compte_pays || this.invoice.compte?.pays || 'France',
      clientId: this.invoice.clientId
    });
    
    // Set payment method
    this.svc.setPayment(this.editModel.moyen_paiement || '');
    this.editMode.set(true);
    console.log('[EDIT] ✅ Mode édition activé, preview initialisé');
  }

  cancelEdit() {
    console.log('[CANCEL] ❌ Annulation de l\'édition');
    this.editModel = null;
    this.editMode.set(false);
    // restore service preview to invoice original values
    if (this.invoice) {
      console.log('[CANCEL] 🔄 Restauration des valeurs originales de la facture');
      const svcProducts = (this.invoice.factureArticles || this.invoice.products || []).map((a: any, idx: number) => ({
        id: String((a as any).article?.id || (a as any).id || `srv-${idx}`),
        articleId: (a as any).article?.id ? Number((a as any).article.id) : ((a as any).articleId ? Number((a as any).articleId) : undefined),
        description: a.description || a.nom || '',
        qty: Number(a.quantite || a.qty || 1),
        unitPrice: Number(a.prix_unitaire || a.unitPrice || 0),
        unite: (a as any).article?.unite || (a as any).unite || 'unité',
        tva: Number(a.tva || 20)
      }));
      console.log('[CANCEL] 📦 Restauration de', svcProducts.length, 'produits dans le service');
      this.svc.setProducts(svcProducts);
      this.svc.setCustomer({
        name: this.invoice.client?.nom || this.invoice.client?.name || '',
        destinataire_facture: this.invoice.compte?.destinataire_facture || '',
      });
      this.svc.recalcTotals();
      console.log('[CANCEL] ✅ Annulation terminée, preview restauré');
    }
  }

  calculateLineTotal(p: any): number {
    const qty = Number(p.quantite || 0);
    const price = Number(p.prix_unitaire || 0);
    return qty * price;
  }

  onProductChange(index: number) {
    if (!this.editModel || !this.editModel.products || !this.editModel.products[index]) {
      console.warn('[CHANGE] ⚠️ Impossible de modifier le produit à l\'index', index);
      return;
    }
    
    // S'assurer que les valeurs sont des nombres
    const p = this.editModel.products[index];
    const oldValues = { quantite: p.quantite, prix_unitaire: p.prix_unitaire, tva: p.tva };
    p.quantite = Number(p.quantite || 0);
    p.prix_unitaire = Number(p.prix_unitaire || 0);
    p.tva = Number(p.tva || 20);
    
    console.log('[CHANGE] 🔄 Modification du produit', index, ':', {
      avant: oldValues,
      apres: { quantite: p.quantite, prix_unitaire: p.prix_unitaire, tva: p.tva },
      factureArticleId: p.factureArticleId,
      articleId: p.articleId
    });
    
    // Recalculer les totaux
    this.recalcEditTotals();
    // Mettre à jour le service pour le preview en temps réel
    this.updateServiceForPreview();
    console.log('[CHANGE] ✅ Produit mis à jour, preview synchronisé');
  }

  onClientChange() {
    if (!this.editModel) return;
    console.log('[CLIENT] 🔄 Modification des informations client (émetteur)');
    this.updateServiceForPreview();
  }

  onCompteChange() {
    if (!this.editModel) return;
    console.log('[COMPTE] 🔄 Modification des informations destinataire');
    this.updateServiceForPreview();
  }

  onClientSiretChange() {
    if (!this.editModel) return;
    this.editModel.client_siret = this.siretService.cleanSiret(this.editModel.client_siret || '');
  }

  async onClientSiretBlur() {
    if (!this.editModel || !this.editModel.client_siret) {
      this.clientSiretMessage = '';
      return;
    }
    const cleanedSiret = this.siretService.cleanSiret(this.editModel.client_siret);
    if (!this.siretService.isValidSiret(cleanedSiret)) {
      this.clientSiretMessage = '⚠️ SIRET invalide (doit contenir 14 chiffres)';
      return;
    }
    this.clientSiretMessage = '🔍 Recherche en cours...';
    console.log('[SIRET] 🔍 Recherche des informations pour le SIRET client:', cleanedSiret);
    try {
      const data = await this.siretService.searchBySiret(cleanedSiret).toPromise();
      if (data) {
        console.log('[SIRET] ✅ Données trouvées pour le client:', data);
        this.editModel.client_raison_sociale = data.raison_sociale || this.editModel.client_raison_sociale;
        this.editModel.client_adresse_ligne1 = data.adresse_ligne1 || this.editModel.client_adresse_ligne1;
        this.editModel.client_adresse_ligne2 = data.adresse_ligne2 || this.editModel.client_adresse_ligne2;
        this.editModel.client_code_postal = data.code_postal || this.editModel.client_code_postal;
        this.editModel.client_ville = data.ville || this.editModel.client_ville;
        this.editModel.client_pays = data.pays || this.editModel.client_pays;
        if (!this.editModel.client_nom) {
          this.editModel.client_nom = data.raison_sociale;
        }
        this.clientSiretMessage = '✅ Informations auto-remplies depuis le SIRET';
        this.onClientChange();
      } else {
        this.clientSiretMessage = '⚠️ Ce SIRET n\'existe pas dans notre base de données. Veuillez renseigner les informations manuellement.';
      }
    } catch (error) {
      console.error('[SIRET] ❌ Erreur lors de la recherche client:', error);
      this.clientSiretMessage = '⚠️ Erreur lors de la recherche. Veuillez renseigner les informations manuellement.';
    }
  }

  onCompteSiretChange() {
    if (!this.editModel) return;
    this.editModel.compte_siret = this.siretService.cleanSiret(this.editModel.compte_siret || '');
  }

  async onCompteSiretBlur() {
    if (!this.editModel || !this.editModel.compte_siret) {
      this.compteSiretMessage = '';
      return;
    }
    const cleanedSiret = this.siretService.cleanSiret(this.editModel.compte_siret);
    if (!this.siretService.isValidSiret(cleanedSiret)) {
      this.compteSiretMessage = '⚠️ SIRET invalide (doit contenir 14 chiffres)';
      return;
    }
    this.compteSiretMessage = '🔍 Recherche en cours...';
    console.log('[SIRET] 🔍 Recherche des informations pour le SIRET destinataire:', cleanedSiret);
    try {
      const data = await this.siretService.searchBySiret(cleanedSiret).toPromise();
      if (data) {
        console.log('[SIRET] ✅ Données trouvées pour le destinataire:', data);
        this.editModel.compte_raison_sociale = data.raison_sociale || this.editModel.compte_raison_sociale;
        this.editModel.compte_adresse_ligne1 = data.adresse_ligne1 || this.editModel.compte_adresse_ligne1;
        this.editModel.compte_adresse_ligne2 = data.adresse_ligne2 || this.editModel.compte_adresse_ligne2;
        this.editModel.compte_code_postal = data.code_postal || this.editModel.compte_code_postal;
        this.editModel.compte_ville = data.ville || this.editModel.compte_ville;
        this.editModel.compte_pays = data.pays || this.editModel.compte_pays;
        if (!this.editModel.compte_destinataire) {
          this.editModel.compte_destinataire = data.raison_sociale;
        }
        this.compteSiretMessage = '✅ Informations auto-remplies depuis le SIRET';
        this.onCompteChange();
      } else {
        this.compteSiretMessage = '⚠️ Ce SIRET n\'existe pas dans notre base de données. Veuillez renseigner les informations manuellement.';
      }
    } catch (error) {
      console.error('[SIRET] ❌ Erreur lors de la recherche destinataire:', error);
      this.compteSiretMessage = '⚠️ Erreur lors de la recherche. Veuillez renseigner les informations manuellement.';
    }
  }

  // Méthode de compatibilité
  onCustomerChange() {
    this.onCompteChange();
  }

  onPaymentChange() {
    if (!this.editModel) {
      console.warn('[PAYMENT] ⚠️ Impossible de modifier le paiement: pas de modèle');
      return;
    }
    console.log('[PAYMENT] 🔄 Modification du moyen de paiement:', this.editModel.moyen_paiement);
    // Mettre à jour le service pour le preview
    this.svc.setPayment(this.editModel.moyen_paiement || '');
    console.log('[PAYMENT] ✅ Moyen de paiement mis à jour dans le preview');
  }

  updateServiceForPreview() {
    if (!this.editModel || !this.editModel.products) {
      console.warn('[PREVIEW] ⚠️ Impossible de mettre à jour le preview: pas de modèle');
      return;
    }
    
    // Mettre à jour les produits dans le service pour le preview
    const svcProducts = this.editModel.products.map((p: any, idx: number) => ({
      id: p.articleId ? String(p.articleId) : (p.id || `tmp-${idx}`),
      articleId: p.articleId ? Number(p.articleId) : undefined,
      description: p.description || '',
      qty: Number(p.quantite || p.qty || 1),
      unitPrice: Number(p.prix_unitaire || p.unitPrice || 0),
      unite: p.unite || 'unité',
      tva: Number(p.tva || 20)
    }));
    
    // Mettre à jour les informations client (émetteur) et compte (destinataire)
    this.svc.setCustomer({
      // Informations émetteur (client)
      name: this.editModel.client_nom || '',
      siret: this.editModel.client_siret || '',
      raison_sociale: this.editModel.client_raison_sociale || '',
      adresse_ligne1: this.editModel.client_adresse_ligne1 || '',
      adresse_ligne2: this.editModel.client_adresse_ligne2 || '',
      code_postal: this.editModel.client_code_postal || '',
      ville: this.editModel.client_ville || '',
      pays: this.editModel.client_pays || 'France',
      email: this.editModel.client_email || '',
      // Informations destinataire (compte)
      destinataire_facture: this.editModel.compte_destinataire || '',
      compte_siret: this.editModel.compte_siret || '',
      compte_raison_sociale: this.editModel.compte_raison_sociale || '',
      compte_adresse_ligne1: this.editModel.compte_adresse_ligne1 || '',
      compte_adresse_ligne2: this.editModel.compte_adresse_ligne2 || '',
      compte_code_postal: this.editModel.compte_code_postal || '',
      compte_ville: this.editModel.compte_ville || '',
      compte_pays: this.editModel.compte_pays || 'France',
      clientId: this.invoice?.clientId
    });
    
    console.log('[PREVIEW] 🔄 Mise à jour du preview avec', svcProducts.length, 'produits');
    this.svc.setProducts(svcProducts);
    
    // Mettre à jour le moyen de paiement
    if (this.editModel.moyen_paiement) {
      this.svc.setPayment(this.editModel.moyen_paiement);
    }
    
    this.svc.recalcTotals();
    console.log('[PREVIEW] ✅ Preview mis à jour');
  }

  addLine() {
    if (!this.editModel) {
      console.warn('[ADD] ⚠️ Impossible d\'ajouter une ligne: pas de modèle d\'édition');
      return;
    }
    
    this.editModel.products = this.editModel.products || [];
    const tmpId = `tmp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newLine = {
      id: tmpId,
      description: '',
      quantite: 1,
      prix_unitaire: 0,
      tva: 20,
      unite: 'unité',
      articleId: undefined
    };
    
    console.log('[ADD] ➕ Ajout d\'une nouvelle ligne:', newLine);
    
    // Créer une nouvelle référence pour forcer la détection de changement
    this.editModel.products = [...this.editModel.products, newLine];
    console.log('[ADD] ✅ Nombre total de lignes:', this.editModel.products.length);
    
    this.recalcEditTotals();
    // Mettre à jour le service pour le preview
    this.updateServiceForPreview();
  }

  removeLine(index: number) {
    if (!this.editModel || !Array.isArray(this.editModel.products)) {
      console.warn('[REMOVE] ⚠️ Impossible de supprimer la ligne', index);
      return;
    }
    
    const lineToRemove = this.editModel.products[index];
    console.log('[REMOVE] ➖ Suppression de la ligne', index, ':', {
      factureArticleId: lineToRemove?.factureArticleId,
      articleId: lineToRemove?.articleId,
      description: lineToRemove?.description
    });
    
    // Créer une nouvelle référence pour forcer la détection de changement
    this.editModel.products = this.editModel.products.filter((_: any, i: number) => i !== index);
    console.log('[REMOVE] ✅ Nombre de lignes restantes:', this.editModel.products.length);
    
    this.recalcEditTotals();
    // Mettre à jour le service pour le preview
    this.updateServiceForPreview();
  }

  recalcEditTotals() {
    if (!this.editModel || !Array.isArray(this.editModel.products)) {
      console.warn('[CALC] ⚠️ Impossible de recalculer: pas de modèle ou produits invalides');
      return;
    }
    
    console.log('[CALC] 🧮 Recalcul des totaux avec', this.editModel.products.length, 'produits');
    
    // Calculer subtotal (HT) et TVA par ligne puis totaux
    const subtotal = this.editModel.products.reduce((s: number, p: any) => {
      const qty = Number(p.quantite ?? p.qty ?? 0);
      const unit = Number(p.prix_unitaire ?? p.unitPrice ?? 0);
      return s + (isFinite(qty) ? qty : 0) * (isFinite(unit) ? unit : 0);
    }, 0);
    const total_tva = this.editModel.products.reduce((s: number, p: any) => {
      const qty = Number(p.quantite ?? p.qty ?? 0);
      const unit = Number(p.prix_unitaire ?? p.unitPrice ?? 0);
      const tva = Number(p.tva ?? 20);
      const lineBase = (isFinite(qty) ? qty : 0) * (isFinite(unit) ? unit : 0);
      return s + lineBase * ((isFinite(tva) ? tva : 20) / 100);
    }, 0);
    const total = parseFloat((subtotal + total_tva).toFixed(2));
    
    const oldTotals = {
      ht: this.editModel.total_ht,
      tva: this.editModel.total_tva,
      ttc: this.editModel.total_ttc
    };
    
    // Créer un nouvel objet pour forcer la détection de changement
    this.editModel = {
      ...this.editModel,
      total_ht: parseFloat(subtotal.toFixed(2)),
      total_tva: parseFloat(total_tva.toFixed(2)),
      total_ttc: total
    };
    
    console.log('[CALC] ✅ Totaux recalculés:', {
      avant: oldTotals,
      apres: {
        ht: this.editModel.total_ht,
        tva: this.editModel.total_tva,
        ttc: this.editModel.total_ttc
      }
    });
    
    // Mettre à jour aussi l'objet invoice pour l'affichage immédiat
    if (this.invoice) {
      this.invoice.total_ht = this.editModel.total_ht;
      this.invoice.total_tva = this.editModel.total_tva;
      this.invoice.total_ttc = this.editModel.total_ttc;
    }
    // Mettre à jour le service pour le preview en temps réel
    this.updateServiceForPreview();
  }

  buildSvcProducts(products?: any[]): any[] {
    const src = Array.isArray(products) ? products : (this.editModel?.products || this.invoice?.factureArticles || this.invoice?.products || []);
    if (!Array.isArray(src)) return [];
    return src.map((p: any, idx: number) => {
      const qty = Number(p.quantite ?? p.qty ?? 1);
      const unitPrice = Number(p.prix_unitaire ?? p.unitPrice ?? 0);
      const tva = Number(p.tva ?? 20);
      const id = p.articleId ? String(p.articleId) : (p.id || `tmp-${idx}`);
      return {
        id,
        description: p.description || p.nom || '',
        qty: isFinite(qty) ? qty : 1,
        unitPrice: isFinite(unitPrice) ? unitPrice : 0,
        tva: isFinite(tva) ? tva : 20
      };
    });
  }

  async saveEdit(): Promise<void> {
    if (!this.invoice?.id) {
      console.error('[SAVE] ❌ Pas de facture à sauvegarder');
      return;
    }
    
    if (!this.editModel) {
      console.error('[SAVE] ❌ Pas de modèle d\'édition');
      return;
    }
    
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    // Stocker dans une variable locale pour éviter les erreurs TypeScript
    const editModel = this.editModel;
    const invoice = this.invoice;
    
    // Recalculer les totaux avant de sauvegarder
    this.recalcEditTotals();
    
    console.log('[SAVE] 💾 Début de la sauvegarde');
    console.log('[SAVE] 📋 Modèle d\'édition:', {
      nbProduits: (editModel.products || []).length,
      total_ht: editModel.total_ht,
      total_tva: editModel.total_tva,
      total_ttc: editModel.total_ttc
    });
    
    // Préparer le DTO pour le backend
    const dto: any = {
      total_ht: Number(editModel.total_ht || 0),
      total_tva: Number(editModel.total_tva || 0),
      total_ttc: Number(editModel.total_ttc || 0),
      date_emission: invoice?.date_emission || new Date().toISOString(),
      moyen_paiement: editModel.moyen_paiement || '',
      // Informations client (émetteur)
      client: {
        nom: editModel.client_nom || '',
        siret: editModel.client_siret || '',
        raison_sociale: editModel.client_raison_sociale || '',
        adresse_ligne1: editModel.client_adresse_ligne1 || '',
        adresse_ligne2: editModel.client_adresse_ligne2 || '',
        code_postal: editModel.client_code_postal || '',
        ville: editModel.client_ville || '',
        pays: editModel.client_pays || 'France',
        email: editModel.client_email || ''
      },
      // Informations compte (destinataire)
      compte: {
        destinataire_facture: editModel.compte_destinataire || '',
        siret: editModel.compte_siret || '',
        raison_sociale: editModel.compte_raison_sociale || '',
        adresse_ligne1: editModel.compte_adresse_ligne1 || '',
        adresse_ligne2: editModel.compte_adresse_ligne2 || '',
        code_postal: editModel.compte_code_postal || '',
        ville: editModel.compte_ville || '',
        pays: editModel.compte_pays || 'France'
      },
      // Compatibilité avec l'ancien format
      clientName: editModel.compte_destinataire || editModel.clientName || ''
    };
    
    // Préparer les articles avec factureArticleId et articleId
    if (editModel.products && Array.isArray(editModel.products)) {
      dto.articles = editModel.products.map((p: any) => {
        const qty = Number(p.quantite) || 1;
        const price = Number(p.prix_unitaire) || 0;
        const tva = Number(p.tva) || 20;
        
        return {
          description: p.description || '',
          quantite: qty,
          prix_unitaire: price,
          tva: tva,
          total_ligne_ht: qty * price,
          total_ligne_ttc: qty * price * (1 + tva / 100),
          // IMPORTANT: Envoyer factureArticleId pour mettre à jour les lignes existantes
          factureArticleId: p.factureArticleId ? Number(p.factureArticleId) : undefined,
          // IMPORTANT: Envoyer articleId pour lier aux articles existants
          articleId: p.articleId ? Number(p.articleId) : undefined
        };
      });
      
      console.log('[SAVE] 📦 Articles à envoyer:', dto.articles.map((a: any) => ({
        description: a.description,
        factureArticleId: a.factureArticleId,
        articleId: a.articleId,
        quantite: a.quantite
      })));
    }
    
    // Mettre à jour le client/compte si nécessaire
    if (editModel.clientName) {
      dto.clientName = editModel.clientName;
      dto.compte = { destinataire_facture: editModel.clientName };
    }
    
    console.log('[SAVE] 📤 Envoi au backend:', JSON.stringify(dto, null, 2));
    
    try {
      // S'assurer que l'ID est au bon format (string pour l'URL)
      const invoiceId = String(invoice?.id);
      if (!invoiceId || invoiceId === 'undefined') {
        throw new Error('ID de facture invalide');
      }
      console.log('[SAVE] 📤 Envoi de la mise à jour pour facture ID:', invoiceId);
      
      // Envoyer la mise à jour au backend
      const result = await this.svc.updateInvoice(invoiceId, dto);
      console.log('[SAVE] ✅ Réponse du backend reçue');
      console.log('[SAVE] 📊 Données retournées:', {
        id: result?.id,
        nbArticles: (result?.factureArticles || []).length
      });
      
      // Attendre un peu pour s'assurer que la DB est à jour
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Recharger COMPLÈTEMENT la facture depuis le serveur
      console.log('[SAVE] 🔄 Rechargement complet depuis le serveur...');
      await this.loadInvoiceData(invoiceId);
      
      // Recharger les conditions
      await this.loadConditions();
      
      // Désactiver le mode édition
      this.editMode.set(false);
      this.editModel = null;
      
      console.log('[SAVE] 🎉 Sauvegarde terminée avec succès!');
      console.log('[SAVE] ✅ Facture affichée avec', (this.invoice?.factureArticles || []).length, 'lignes');
      
      // Afficher un message de succès
      alert('✅ Facture enregistrée avec succès !');
      
    } catch (e: any) {
      console.error('[SAVE] ❌ Erreur lors de la sauvegarde:', e);
      const errorMsg = e?.error?.message || e?.message || String(e);
      this.errorMessage.set(`Erreur lors de la sauvegarde: ${errorMsg}`);
      alert(`❌ Erreur lors de la sauvegarde: ${errorMsg}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onDelete(): Promise<void> {
    if (!this.invoice?.id) return;
    if (!confirm('Confirmez la suppression de cette facture ? Cette action est irréversible.')) return;
    const invoiceId = this.invoice.id;
    this.isLoading.set(true);
    try {
      await this.svc.deleteInvoice(invoiceId);
      if (this.router) {
        this.router.navigate(['/invoices']);
      }
    } catch (e: any) {
      this.errorMessage.set(`Erreur lors de la suppression: ${e?.message || String(e)}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  formatDate(date: string | Date | null | undefined): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatCurrency(amount: number | string): string {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (!numAmount && numAmount !== 0) return 'N/A';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(numAmount);
  }

  parseFloat(value: string | number): number {
    return typeof value === 'string' ? parseFloat(value) : value;
  }

  formatQty(amount: any): string {
    if (amount === null || amount === undefined || amount === '') return '0';
    // Convertir en nombre, gérer les strings avec des zéros en trop
    const n = parseFloat(String(amount));
    if (!isFinite(n)) return '0';
    // Retourner un entier si pas de décimales, sinon max 2 décimales
    return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
  }

  // ═══════════════════════════════════════════════════════════════
  // MÉTHODES POUR LES CONDITIONS
  // ═══════════════════════════════════════════════════════════════

  async loadConditions(): Promise<void> {
    if (!this.invoice?.id) {
      console.log('[CONDITIONS] ⚠️ Pas d\'ID de facture, impossible de charger les conditions');
      this.conditions = [];
      if (this.cdr) {
        this.cdr.detectChanges();
      }
      return;
    }
    
    const invoiceId = this.invoice.id;
    try {
      console.log('[CONDITIONS] 📥 Chargement des conditions pour facture:', invoiceId);
      const loadedConditions = await this.svc.getConditions(String(invoiceId));
      console.log('[CONDITIONS] 📦 Conditions reçues du service:', loadedConditions);
      
      // S'assurer que c'est un tableau
      this.conditions = Array.isArray(loadedConditions) ? loadedConditions : [];
      console.log('[CONDITIONS] ✅ Conditions chargées:', this.conditions.length, this.conditions);
      
      // Forcer la mise à jour de la vue
      if (this.cdr) {
        this.cdr.detectChanges();
      }
    } catch (error: any) {
      console.error('[CONDITIONS] ❌ Erreur lors du chargement:', error);
      this.conditions = [];
      if (this.cdr) {
        this.cdr.detectChanges();
      }
    }
  }

  async addCondition(): Promise<void> {
    if (!this.invoice?.id) {
      alert('❌ Erreur: Facture introuvable');
      return;
    }
    
    if (!this.newConditionDescription || this.newConditionDescription.trim().length === 0) {
      alert('❌ Veuillez saisir une description');
      return;
    }

    const invoiceId = this.invoice.id;
    const description = this.newConditionDescription;
    this.isLoadingCondition = true;
    const descriptionToSave = description.trim();
    
    try {
      console.log('[CONDITIONS] 💾 Ajout de condition:', descriptionToSave);
      await this.svc.addCondition(String(invoiceId), descriptionToSave);
      console.log('[CONDITIONS] ✅ Condition ajoutée avec succès');
      
      // Réinitialiser le formulaire AVANT de recharger
      this.newConditionDescription = '';
      this.showAddConditionForm = false;
      
      // Attendre un peu pour que la DB soit à jour
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Recharger les conditions
      await this.loadConditions();
      
      // Forcer la mise à jour de la vue
      if (this.cdr) {
        this.cdr.detectChanges();
      }
      
      alert('✅ Condition ajoutée avec succès !');
    } catch (error: any) {
      console.error('[CONDITIONS] ❌ Erreur lors de l\'ajout:', error);
      const errorMsg = error?.error?.message || error?.message || String(error);
      alert(`❌ Erreur lors de l'ajout de la condition: ${errorMsg}`);
    } finally {
      // S'assurer que isLoadingCondition est toujours remis à false
      this.isLoadingCondition = false;
      console.log('[CONDITIONS] 🔄 isLoadingCondition remis à false');
      // Forcer la mise à jour de la vue même en cas d'erreur
      if (this.cdr) {
        this.cdr.detectChanges();
      }
    }
  }

  cancelAddCondition(): void {
    this.showAddConditionForm = false;
    this.newConditionDescription = '';
  }

  async deleteCondition(conditionId: number): Promise<void> {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette condition ?')) {
      return;
    }

    if (!this.invoice?.id) return;

    const invoiceId = this.invoice.id;
    try {
      await this.svc.deleteCondition(String(invoiceId), conditionId);
      // Recharger les conditions
      await this.loadConditions();
      alert('✅ Condition supprimée !');
    } catch (error: any) {
      console.error('[CONDITIONS] ❌ Erreur lors de la suppression:', error);
      alert(`❌ Erreur lors de la suppression: ${error?.message || String(error)}`);
    }
  }

  trackByProductId(index: number, item: any): any {
    return item.id || item.factureArticleId || index;
  }

  trackByFactureArticleId(index: number, item: any): any {
    // Utiliser l'ID de la ligne factureArticle pour un suivi fiable
    return item.id || item.factureArticleId || `fa-${index}`;
  }

  trackByConditionId(index: number, item: any): any {
    return item.id || `condition-${index}`;
  }

  // ============ GESTION DES PAIEMENTS ============

  async loadPaymentInfo() {
    if (!this.invoice?.id) return;
    
    this.isLoadingPaymentInfo.set(true);
    try {
      const info = await this.paymentService.getPaymentInfo(this.invoice.id);
      this.paymentInfo.set(info);
      console.log('[PAYMENT] ✅ Informations de paiement chargées:', {
        total_ttc: info.total_ttc,
        total_paye: info.total_paye,
        montant_restant: info.montant_restant,
        paid_status: info.paid_status,
        nb_paiements: info.paiements.length
      });
    } catch (error: any) {
      console.error('[PAYMENT] ❌ Erreur lors du chargement des informations de paiement:', error);
      this.paymentInfo.set(null);
    } finally {
      this.isLoadingPaymentInfo.set(false);
    }
  }

  canAddPayment(): boolean {
    if (!this.newPayment.date || !this.newPayment.moyen || !this.newPayment.reference) {
      console.log('[PAYMENT] ⚠️ Validation échouée: champs manquants', {
        date: this.newPayment.date,
        moyen: this.newPayment.moyen,
        reference: this.newPayment.reference
      });
      return false;
    }
    if (!this.newPayment.montant || this.newPayment.montant <= 0) {
      console.log('[PAYMENT] ⚠️ Validation échouée: montant invalide', this.newPayment.montant);
      return false;
    }
    const montantRestant = this.getMontantRestant();
    // Utiliser une tolérance de 0.01 pour gérer les erreurs de précision des nombres à virgule flottante
    // Autoriser si le montant est inférieur ou égal au montant restant (avec tolérance)
    const tolerance = 0.01;
    if (this.newPayment.montant > montantRestant + tolerance) {
      console.log('[PAYMENT] ⚠️ Validation échouée: montant trop élevé', {
        montant: this.newPayment.montant,
        montantRestant: montantRestant,
        difference: this.newPayment.montant - montantRestant
      });
      return false;
    }
    console.log('[PAYMENT] ✅ Validation réussie', {
      montant: this.newPayment.montant,
      montantRestant: montantRestant
    });
    return true;
  }

  async addPayment() {
    console.log('[PAYMENT] 🔵 Tentative d\'enregistrement du paiement');
    console.log('[PAYMENT] 📋 Données:', {
      invoiceId: this.invoice?.id,
      canAddPayment: this.canAddPayment(),
      newPayment: this.newPayment,
      paymentInfo: this.paymentInfo()
    });

    if (!this.invoice?.id) {
      console.error('[PAYMENT] ❌ Pas d\'ID de facture');
      alert('❌ Erreur: Facture introuvable');
      return;
    }

    if (!this.canAddPayment()) {
      console.warn('[PAYMENT] ⚠️ Validation échouée');
      const montantRestant = this.getMontantRestant();
      const tolerance = 0.01;
      if (this.newPayment.montant > montantRestant + tolerance) {
        alert(`❌ Le montant du paiement (${this.formatCurrency(this.newPayment.montant)}) dépasse le montant restant à payer (${this.formatCurrency(montantRestant)})`);
      } else {
        alert('❌ Veuillez remplir tous les champs obligatoires');
      }
      return;
    }

    this.isLoadingPayment.set(true);
    this.newPayment.factureId = this.invoice.id;

    // Convertir la date au format ISO si nécessaire
    let paymentDate = this.newPayment.date;
    if (paymentDate && !paymentDate.includes('T')) {
      // Si la date est au format YYYY-MM-DD, ajouter l'heure
      paymentDate = paymentDate + 'T00:00:00.000Z';
    }

    const paymentDto: CreatePaymentDto = {
      factureId: this.invoice.id,
      date: paymentDate,
      moyen: this.newPayment.moyen,
      montant: Number(this.newPayment.montant),
      reference: this.newPayment.reference.trim()
    };

    console.log('[PAYMENT] 📤 Envoi au backend:', JSON.stringify(paymentDto, null, 2));

    try {
      const result = await this.paymentService.createPayment(paymentDto);
      console.log('[PAYMENT] ✅ Réponse du backend:', result);
      console.log('[PAYMENT] ✅ Paiement enregistré avec succès');
      
      // Recharger les informations de paiement
      await this.loadPaymentInfo();
      
      // Recharger la facture pour mettre à jour le statut
      if (this.invoice?.id) {
        await this.loadInvoiceData(String(this.invoice.id));
      }
      
      // Réinitialiser le formulaire
      this.cancelAddPayment();
      
      alert('✅ Paiement enregistré avec succès !');
    } catch (error: any) {
      console.error('[PAYMENT] ❌ Erreur lors de l\'enregistrement du paiement:', error);
      const errorMsg = error?.error?.message || error?.message || 'Erreur inconnue';
      alert(`❌ Erreur lors de l'enregistrement du paiement: ${errorMsg}`);
    } finally {
      this.isLoadingPayment.set(false);
    }
  }

  cancelAddPayment() {
    this.showAddPaymentForm = false;
    this.newPayment = {
      factureId: this.invoice?.id || 0,
      date: new Date().toISOString().split('T')[0],
      moyen: 'virement',
      montant: 0,
      reference: ''
    };
  }

  async deletePayment(paymentId: number) {
    if (!confirm('Confirmez la suppression de ce paiement ? Cette action est irréversible.')) {
      return;
    }

    this.isLoadingPayment.set(true);
    try {
      await this.paymentService.deletePayment(paymentId);
      console.log('[PAYMENT] ✅ Paiement supprimé avec succès');
      
      // Recharger les informations de paiement
      await this.loadPaymentInfo();
      
      alert('✅ Paiement supprimé avec succès !');
    } catch (error: any) {
      console.error('[PAYMENT] ❌ Erreur lors de la suppression du paiement:', error);
      const errorMsg = error?.error?.message || error?.message || 'Erreur inconnue';
      alert(`❌ Erreur lors de la suppression du paiement: ${errorMsg}`);
    } finally {
      this.isLoadingPayment.set(false);
    }
  }

  formatPaymentStatus(status?: string): string {
    if (!status) return 'Non défini';
    const mapping: Record<string, string> = {
      'non_paye': 'Non payé',
      'partiellement_paye': 'Partiellement payé',
      'paye': 'Payé'
    };
    return mapping[status] || status;
  }

  getPaymentStatusColor(status?: string): string {
    if (!status) return '#888';
    const mapping: Record<string, string> = {
      'non_paye': '#f87171',
      'partiellement_paye': '#fbbf24',
      'paye': '#4ade80'
    };
    return mapping[status] || '#888';
  }

  formatPaymentMethod(method: string): string {
    const mapping: Record<string, string> = {
      'cheque': 'Chèque',
      'virement': 'Virement bancaire',
      'carte': 'Carte bancaire',
      'autre': 'Autre'
    };
    return mapping[method.toLowerCase()] || method;
  }

  trackByPaymentId(index: number, item: Payment): any {
    return item.id || `payment-${index}`;
  }

  // ============ CALCULS DE PAIEMENT EN TEMPS RÉEL ============
  
  /**
   * Calcule le total TTC de la facture
   */
  getTotalTTC(): number {
    if (!this.invoice) return 0;
    const totalTTC = parseFloat(String(this.invoice.total_ttc || this.invoice.total || 0));
    return isNaN(totalTTC) ? 0 : totalTTC;
  }

  /**
   * Calcule le total payé (somme de tous les paiements enregistrés)
   */
  getTotalPaye(): number {
    if (!this.paymentInfo()) return 0;
    const paiements = this.paymentInfo()!.paiements || [];
    const totalPaye = paiements.reduce((sum, p) => {
      const montant = parseFloat(String(p.montant || 0));
      return sum + (isNaN(montant) ? 0 : montant);
    }, 0);
    return totalPaye;
  }

  /**
   * Calcule le montant restant à payer (Total TTC - Total payé)
   * Arrondi à 2 décimales pour éviter les problèmes de précision
   */
  getMontantRestant(): number {
    const totalTTC = this.getTotalTTC();
    const totalPaye = this.getTotalPaye();
    const montantRestant = totalTTC - totalPaye;
    // Arrondir à 2 décimales pour éviter les erreurs de précision (ex: 1696.4000000001)
    return Math.max(0, Math.round(montantRestant * 100) / 100);
  }

  onPaymentButtonHover(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement && !btnElement.hasAttribute('disabled')) {
      btnElement.style.transform = 'translateY(-2px)';
      btnElement.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.4)';
    }
  }

  onPaymentButtonLeave(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement) {
      btnElement.style.transform = 'translateY(0)';
      btnElement.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)';
    }
  }

  onPaymentCardHover(event: MouseEvent) {
    const card = event.currentTarget as HTMLElement;
    card.style.transform = 'translateX(4px)';
    card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
  }

  onPaymentCardLeave(event: MouseEvent) {
    const card = event.currentTarget as HTMLElement;
    card.style.transform = 'translateX(0)';
    card.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
  }

  onDeleteButtonHover(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement && !btnElement.hasAttribute('disabled')) {
      btnElement.style.background = 'rgba(248, 113, 113, 0.2)';
      btnElement.style.borderColor = 'rgba(248, 113, 113, 0.5)';
      btnElement.style.transform = 'scale(1.05)';
    }
  }

  onDeleteButtonLeave(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement) {
      btnElement.style.background = 'rgba(248, 113, 113, 0.1)';
      btnElement.style.borderColor = 'rgba(248, 113, 113, 0.3)';
      btnElement.style.transform = 'scale(1)';
    }
  }

  onInputFocus(event: Event) {
    const target = event.target as HTMLElement;
    if (target) {
      target.style.borderColor = '#3b82f6';
      target.style.background = '#2f2f2f';
    }
  }

  onInputBlur(event: Event) {
    const target = event.target as HTMLElement;
    if (target) {
      target.style.borderColor = '#444';
      target.style.background = '#2a2a2a';
    }
  }

  onCancelButtonHover(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement) {
      btnElement.style.borderColor = '#666';
      btnElement.style.color = '#fff';
    }
  }

  onCancelButtonLeave(event: MouseEvent) {
    const button = event.target as HTMLElement;
    const btnElement = button.closest('button');
    if (btnElement) {
      btnElement.style.borderColor = '#555';
      btnElement.style.color = '#ccc';
    }
  }
}