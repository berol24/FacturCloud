import { Injectable, signal, computed, inject } from '@angular/core';
import type { Invoice, Customer, Product } from './models';
import { AuthService } from '../services/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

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
    const subtotal = invoice.products.reduce((s: number, p: Product) => s + p.qty * p.unitPrice, 0);
    const tax = parseFloat((subtotal * 0.2).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));
    return { subtotal, tax, total };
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
    const API_BASE = (window as any).__env?.API_BASE;
    return API_BASE || 'http://localhost:3000';
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
    return headers;
  }

  async sendInvoice(baseUrl = '/factures') {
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

    const dto: any = {
      clientId: clientId,
      articles: inv.products.map((p: Product) => ({
        description: p.description || '',
        quantite: String(p.qty || 1),
        prix_unitaire: String(p.unitPrice || 0),
        tva: String(p.tva || 20),
        total_ligne_ht: String((p.qty || 0) * (p.unitPrice || 0)),
        total_ligne_ttc: String((p.qty || 0) * (p.unitPrice || 0) * (1 + (p.tva || 20) / 100))
      })),
      total_ht: String(inv.subtotal),
      total_tva: String(inv.tax),
      total_ttc: String(inv.total),
      moyen_paiement: inv.payment || '',
      client: customer.siret || customer.raison_sociale ? {
        nom: customer.name || '',
        siret: customer.siret || '',
        raison_sociale: customer.raison_sociale || '',
        adresse_ligne1: customer.adresse_ligne1 || '',
        adresse_ligne2: customer.adresse_ligne2 || '',
        code_postal: customer.code_postal || '',
        ville: customer.ville || '',
        pays: customer.pays || 'France',
        email: customer.email || ''
      } : undefined,
      compte: customer.destinataire_facture || customer.compte_siret ? {
        destinataire_facture: customer.destinataire_facture || '',
        siret: customer.compte_siret || '',
        raison_sociale: customer.compte_raison_sociale || '',
        adresse_ligne1: customer.compte_adresse_ligne1 || '',
        adresse_ligne2: customer.compte_adresse_ligne2 || '',
        code_postal: customer.compte_code_postal || '',
        ville: customer.compte_ville || '',
        pays: customer.compte_pays || 'France'
      } : undefined
    };

    if (customer.compteId) {
      dto.compteId = Number(customer.compteId);
    }

    try {
      const response = await firstValueFrom(
        this.http.post<any>(url, dto, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] Ô£à Facture cr├®├®e:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la cr├®ation:', error);
      throw error;
    }
  }

  async findAll(): Promise<any[]> {
    const API_BASE = this.getApiBase();
    const url = `${API_BASE}/factures`;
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
    const url = `${API_BASE}/factures/${id}`;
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
    const url = `${API_BASE}/factures/${id}`;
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
    const url = `${API_BASE}/factures/${id}/finalize`;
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
    const url = `${API_BASE}/factures/${id}/publish`;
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
    const url = `${API_BASE}/factures/${id}/pdf`;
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
    const url = `${API_BASE}/factures/${id}`;
    try {
      const response = await firstValueFrom(
        this.http.delete<any>(url, { headers: this.getHeaders() })
      );
      console.log('[InvoiceService] Ô£à Facture supprim├®e:', response);
      return response;
    } catch (error: any) {
      console.error('[InvoiceService] ÔØî Erreur lors de la suppression:', error);
      throw error;
    }
  }
}

