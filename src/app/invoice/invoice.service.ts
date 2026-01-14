import { Injectable, signal, computed, inject } from '@angular/core';
import type { Invoice, Customer, Product } from './models';
import { AuthService } from '../services/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

const defaultInvoice: Invoice = {
  customer: { 
    name: '',
    destinataire_facture: '',
    raison_sociale: '',
    siret: '',
    adresse_ligne1: '',
    code_postal: '',
    ville: '',
    pays: 'France'
  },
  products: [],
  payment: '',
  notes: '',
  subtotal: 0,
  tax: 0,
  total: 0
};

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private _invoice = signal<Invoice>({ ...defaultInvoice });

  readonly invoice = this._invoice;

  private computeTotals(invoice: Invoice) {
    // Calculer le sous-total HT (somme de toutes les lignes)
    const subtotal = invoice.products.reduce((s: number, p: Product) => {
      const qty = Number(p.qty) || 0;
      const price = Number(p.unitPrice) || 0;
      return s + (qty * price);
    }, 0);
    
    // Calculer la TVA totale (somme des TVA de chaque ligne)
    const tax = invoice.products.reduce((s: number, p: Product) => {
      const qty = Number(p.qty) || 0;
      const price = Number(p.unitPrice) || 0;
      const tvaRate = Number(p.tva) || 20;
      const lineTotal = qty * price;
      const lineTax = lineTotal * (tvaRate / 100);
      return s + lineTax;
    }, 0);
    
    // Total TTC = HT + TVA
    const total = subtotal + tax;
    
    return { 
      subtotal: parseFloat(subtotal.toFixed(2)), 
      tax: parseFloat(tax.toFixed(2)), 
      total: parseFloat(total.toFixed(2)) 
    };
  }

  setCustomer(customer: Customer) {
    this._invoice.update((inv) => ({ ...inv, customer }));
    this.recalc();
  }

  setProducts(products: Product[]) {
    this._invoice.update((inv) => ({ ...inv, products }));
    this.recalc();
  }

  setPayment(payment: string) {
    this._invoice.update((inv) => ({ ...inv, payment }));
  }

  setNotes(notes: string) {
    this._invoice.update((inv) => ({ ...inv, notes }));
  }

  private recalc() {
    const vals = this.computeTotals(this._invoice());
    this._invoice.update((inv) => ({ ...inv, subtotal: vals.subtotal, tax: vals.tax, total: vals.total }));
  }

  recalcTotals() {
    this.recalc();
  }

  resetInvoice() {
    this._invoice.set({ ...defaultInvoice });
  }

  addEmptyProduct() {
    const p: Product = { id: String(Date.now()), description: '', qty: 1, unitPrice: 0 };
    this._invoice.update((inv) => ({ ...inv, products: [...inv.products, p] }));
    this.recalc();
  }

  removeProduct(id?: string) {
    if (!id) return;
    this._invoice.update((inv) => ({ ...inv, products: inv.products.filter((p: Product) => p.id !== id) }));
    this.recalc();
  }

  updateProduct(updated: Product) {
    this._invoice.update((inv) => ({
      ...inv,
      products: inv.products.map((p: Product) => (p.id === updated.id ? { ...p, ...updated } : p))
    }));
    this.recalc();
  }

  private getApiBase(): string {
    // Toujours pointer vers l'API absolue
    return environment.apiUrl;
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
    return headers;
  }

  async sendInvoice(baseUrl = '/invoices') {
    const API_BASE = this.getApiBase();
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const inv = this._invoice();
    const customer = inv.customer;
    const rawClientId = (customer as any).clientId;
    let clientId = rawClientId !== undefined && rawClientId !== null && rawClientId !== '' ? Number(rawClientId) : undefined;

    if (!clientId) {
      const authClientId = this.authService.getClientId();
      if (authClientId) {
        clientId = authClientId;
      }
    }

    // Le numéro de facture sera généré automatiquement par le backend lors de la publication
    // Conforme aux exigences légales françaises: FAC-AAAA-NNNNN
    const dateEmission = new Date().toISOString();
    
    const dto: any = {
      // Champs requis par le DTO
      // numero_facture n'est plus envoyé, il sera généré à la publication
      type: 'facture',
      date_emission: dateEmission,
      total_ht: Number(inv.subtotal) || 0,
      total_tva: Number(inv.tax) || 0,
      total_ttc: Number(inv.total) || 0,
      devise: 'EUR',
      clientId: clientId || 1, // Fallback à 1 si non défini
      // Articles
      articles: inv.products.map((p: Product) => ({
        description: p.description || '',
        quantite: String(p.qty || 1),
        prix_unitaire: String(p.unitPrice || 0),
        unite: p.unite || 'unité',
        tva: String(p.tva || 20),
        total_ligne_ht: String((p.qty || 0) * (p.unitPrice || 0)),
        total_ligne_ttc: String((p.qty || 0) * (p.unitPrice || 0) * (1 + (p.tva || 20) / 100)),
        // Inclure articleId si présent (pour lier au catalogue d'articles)
        articleId: p.articleId || (p.id && !isNaN(Number(p.id)) ? Number(p.id) : undefined)
      }))
    };

    // Champs optionnels - ne pas envoyer si vide
    if (inv.payment && inv.payment.trim() !== '') {
      dto.moyen_paiement = inv.payment;
    }

    // Informations client (émetteur) - seulement si des données existent
    if (customer.siret || customer.raison_sociale || customer.name) {
      dto.client = {
        nom: customer.name || '',
        siret: customer.siret || '',
        raison_sociale: customer.raison_sociale || '',
        adresse_ligne1: customer.adresse_ligne1 || '',
        adresse_ligne2: customer.adresse_ligne2 || '',
        code_postal: customer.code_postal || '',
        ville: customer.ville || '',
        pays: customer.pays || 'France',
        email: customer.email || '',
        iban: customer.iban || undefined,
        bic: customer.bic || undefined
      };
    }

    // Informations compte (destinataire) - seulement si des données existent
    if (customer.destinataire_facture || customer.compte_siret) {
      dto.compte = {
        destinataire_facture: customer.destinataire_facture || '',
        siret: customer.compte_siret || '',
        raison_sociale: customer.compte_raison_sociale || '',
        adresse_ligne1: customer.compte_adresse_ligne1 || '',
        adresse_ligne2: customer.compte_adresse_ligne2 || '',
        code_postal: customer.compte_code_postal || '',
        ville: customer.compte_ville || '',
        pays: customer.compte_pays || 'France'
      };
    }

    if (customer.compteId) {
      dto.compteId = Number(customer.compteId);
    }
    
    console.log('[InvoiceService] 📤 DTO à envoyer:', JSON.stringify(dto, null, 2));

    try {
      console.log('[InvoiceService] 📤 Envoi DTO complet:', JSON.stringify(dto, null, 2));
      const response = await firstValueFrom(
        this.http.post<any>(url, dto, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] ✅ Facture créée:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ❌ Erreur lors de la création:', error);
      if (error.error) {
        console.error('[InvoiceService] Détails erreur backend:', {
          status: error.status,
          message: error.error.message || error.error,
          errors: error.error.errors || 'Aucun détail'
        });
      }
      throw error;
    }
  }

  async findAll(): Promise<any[]> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices`;
    try {
      const response = await firstValueFrom(
        this.http.get<any[]>(url, { headers: this.getHeaders() })
      );
      return response || [];
    } catch (error: any) {
      console.error('[InvoiceService] Erreur lors de la récupération des factures:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}`;
    try {
      const response = await firstValueFrom(
        this.http.get<any>(url, { headers: this.getHeaders() })
      );
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la r├®cup├®ration:', error);
      throw error;
    }
  }

  async updateInvoice(id: string, patch: any): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}`;
    try {
      const response = await firstValueFrom(
        this.http.patch<any>(url, patch, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] Ô£à Facture mise ├á jour:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la mise ├á jour:', error);
      throw error;
    }
  }

  async findCompteBySiret(siret: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/comptes/siret/${siret}`;
    try {
      const response = await firstValueFrom(
        this.http.get<any>(url, { headers: this.getHeaders() })
      );
      return response;
    } catch (error: any) {
      console.warn('[InvoiceService] Compte non trouv├® pour SIRET:', siret);
      return null;
    }
  }

  async finalizeInvoice(id: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}/finalize`;
    try {
      const response = await firstValueFrom(
        this.http.post<any>(url, {}, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] Ô£à Facture finalis├®e:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la finalisation:', error);
      throw error;
    }
  }

  async publishInvoice(id: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}/publish`;
    try {
      const response = await firstValueFrom(
        this.http.post<any>(url, {}, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] Ô£à Facture publi├®e:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la publication:', error);
      throw error;
    }
  }

  async downloadPdf(id: string): Promise<Blob> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}/pdf`;
    try {
      const response = await firstValueFrom(
        this.http.get(url, { headers: this.getHeaders(), responseType: 'blob' })
      );
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors du t├®l├®chargement PDF:', error);
      throw error;
    }
  }

  async deleteInvoice(id: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${id}`;
    try {
      const response = await firstValueFrom(
        this.http.delete<any>(url, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] ✅ Facture supprimée:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ❌ Erreur lors de la suppression:', error);
      throw error;
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // MÉTHODES POUR LES CONDITIONS
  // ═══════════════════════════════════════════════════════════════

  async getConditions(invoiceId: string): Promise<any[]> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${invoiceId}/conditions`;
    try {
      console.log('[InvoiceService] 📥 Récupération des conditions pour facture:', invoiceId);
      const response = await firstValueFrom(
        this.http.get<any[]>(url, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] 📦 Réponse brute des conditions:', response);
      const conditions = Array.isArray(response) ? response : [];
      console.log('[InvoiceService] ✅ Conditions normalisées:', conditions.length, conditions);
      return conditions;
    } catch (error: any) {
      console.error('[InvoiceService] ❌ Erreur lors de la récupération des conditions:', error);
      console.error('[InvoiceService] Détails erreur:', {
        status: error.status,
        statusText: error.statusText,
        message: error.message,
        error: error.error
      });
      return [];
    }
  }

  async addCondition(invoiceId: string, description: string): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${invoiceId}/conditions`;
    try {
      const response = await firstValueFrom(
        this.http.post<any>(url, { description }, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] ✅ Condition ajoutée:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ❌ Erreur lors de l\'ajout de la condition:', error);
      throw error;
    }
  }

  async deleteCondition(invoiceId: string, conditionId: number): Promise<any> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/invoices/${invoiceId}/conditions/${conditionId}`;
    try {
      const response = await firstValueFrom(
        this.http.delete<any>(url, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] ✅ Condition supprimée:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ❌ Erreur lors de la suppression de la condition:', error);
      throw error;
    }
  }
}

