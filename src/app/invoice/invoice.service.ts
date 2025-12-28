import { Injectable, signal, computed, inject } from '@angular/core';
import type { Invoice, Customer, Product } from './models';
import { AuthService } from '../auth/auth.service';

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
  private _invoice = signal<Invoice>({ ...defaultInvoice });

  readonly invoice = this._invoice;

  private computeTotals(invoice: Invoice) {
    const subtotal = invoice.products.reduce((s, p) => s + p.qty * p.unitPrice, 0);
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

  // expose a public method to force recalculation from outside components
  recalcTotals() {
    this.recalc();
  }

  /** Reset invoice to default empty state (used when starting a new creation) */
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
    this._invoice.update((inv) => ({ ...inv, products: inv.products.filter((p) => p.id !== id) }));
    this.recalc();
  }

  updateProduct(updated: Product) {
    this._invoice.update((inv) => ({
      ...inv,
      products: inv.products.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
    }));
    this.recalc();
  }

  async sendInvoice(baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    // Map internal Invoice to backend CreateFactureDto expected by GROUPE_10_MyInvoice
    const inv = this._invoice();
    const customer = inv.customer;
    const rawClientId = (customer as any).clientId;
    let clientId = rawClientId !== undefined && rawClientId !== null && rawClientId !== '' ? Number(rawClientId) : undefined;

    // If no clientId provided, try to get the first available clientId from user's token
    if (!clientId) {
      const firstClientId = this.authService.getFirstClientId();
      if (firstClientId) {
        clientId = firstClientId;
      }
    }

    if (!clientId) {
      throw new Error('Un client ID est requis pour créer une facture.');
    }

    // Validate that user has access to the clientId (if provided and user is not admin)
    if (clientId && !this.authService.hasAccessToClient(clientId)) {
      throw new Error(`Vous n'avez pas accès au client avec l'ID ${clientId}. Veuillez utiliser un client auquel vous avez accès.`);
    }

    // Build facture DTO. Do NOT send a nested `compte` object by default
    // because the API validation may forbid unexpected nested properties.
    // If there is an existing account, provide `compteId` instead.
    const dto: any = {
      numero_facture: inv.id ? String(inv.id) : `INV-${Date.now()}`,
      type: 'facture',
      date_emission: new Date().toISOString(),
      total_ht: inv.subtotal,
      total_tva: inv.tax,
      total_ttc: inv.total,
      devise: 'EUR',
      clientId: clientId,
      moyen_paiement: inv.payment || undefined,
      etat: undefined,
    };

    // Attach product lines as articles so backend can persist them
    if (Array.isArray(inv.products) && inv.products.length) {
      dto.articles = inv.products.map(p => ({
        description: p.description || '',
        quantite: p.qty ?? (p as any).quantity ?? 1,
        prix_unitaire: p.unitPrice ?? (p as any).prix_unitaire ?? 0,
        tva: (p as any).tva ?? 20,
        total_ligne_ht: (p.qty * (p.unitPrice ?? (p as any).prix_unitaire ?? 0)),
        total_ligne_ttc: ((p.qty * (p.unitPrice ?? (p as any).prix_unitaire ?? 0)) * (1 + (((p as any).tva ?? 20) / 100)))
      }));
    }

    // If the customer already has a `compteId` (existing account), include it.
    // If you need to create a new compte, call the `/comptes` endpoint first
    // from the frontend, then set `compteId` here with the created id.
    const providedCompteId = (customer as any).compteId ?? (customer as any).compteID ?? undefined;
    if (providedCompteId !== undefined && providedCompteId !== null && providedCompteId !== '') {
      dto.compteId = Number(providedCompteId);
    }
    

    try {
      // Ensure we have an associated compteId: prefer existing compteId, else try SIRET lookup, else create compte
      const customerSiret = (customer as any).siret || undefined;
      const existingCompteId = (customer as any).compteId ?? (customer as any).compteID ?? undefined;

      if (!dto.compteId) {
        if (existingCompteId) {
          dto.compteId = Number(existingCompteId);
        } else if (customerSiret) {
          const found = await this.findCompteBySiret(customerSiret);
          if (found && found.id) {
            dto.compteId = Number(found.id);
          }
        }

        // If still no compteId, and we have required compte fields, create the compte first
        if (!dto.compteId) {
          // prepare compte payload according to CreateCompteDto requirements
          const comptePayload: any = {
            clientId: clientId,
            destinataire_facture: customer.destinataire_facture || customer.name || '',
            siret: customer.siret || '',
            raison_sociale: customer.raison_sociale || customer.name || '',
            adresse_ligne1: customer.adresse_ligne1 || customer.address || '',
            adresse_ligne2: customer.adresse_ligne2 || undefined,
            code_postal: customer.code_postal || '',
            ville: customer.ville || '',
            pays: customer.pays || 'France',
            commentaire: customer.commentaire || undefined,
            actif: true
          };

          // Validate required fields before attempting create
          const missing = [];
          if (!comptePayload.destinataire_facture) missing.push('destinataire_facture');
          if (!comptePayload.siret) missing.push('siret');
          if (!comptePayload.raison_sociale) missing.push('raison_sociale');
          if (!comptePayload.adresse_ligne1) missing.push('adresse_ligne1');
          if (!comptePayload.code_postal) missing.push('code_postal');
          if (!comptePayload.ville) missing.push('ville');

          if (missing.length > 0) {
            throw new Error('Données de compte manquantes: ' + missing.join(', ') + '. Remplissez ces champs ou fournissez un compte existant.');
          }

          // Create compte
          const created = await this.createCompte(comptePayload);
          if (created && created.id) {
            dto.compteId = Number(created.id);
          }
        }
      }
      // Try multiple possible token keys that might be used
      const token = localStorage.getItem('auth_token') || 
                    localStorage.getItem('token') || 
                    localStorage.getItem('access_token');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        throw new Error('No authentication token found. Please login first.');
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(dto)
      });
      if (!res.ok) {
        // try to parse JSON error body for clearer message
        let errText = '';
        try {
          const err = await res.json();
          errText = err && err.message ? err.message : JSON.stringify(err || {});
        } catch {
          errText = await res.text().catch(() => '');
        }
        
        // Provide clearer error messages
        if (res.status === 401) {
          throw new Error('Authentication failed. Please login again.');
        }
        if (res.status === 400) {
          if (errText.includes('not allowed to create facture for this client')) {
            throw new Error('Vous n\'avez pas le droit de créer une facture pour ce client. Vérifiez que le client ID correspond à un de vos clients autorisés.');
          }
          if (errText.includes('Client with ID') && errText.includes('not found')) {
            throw new Error('Le client spécifié n\'existe pas. Veuillez vérifier l\'ID du client.');
          }
        }
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }
      const data = await res.json();
      return data;
    } catch (e) {
      console.error('Failed to send invoice', e);
      throw e;
    }
  }

  /** Create a new Compte via POST /comptes and return the created resource */
  async createCompte(payload: any, baseUrl = '/comptes') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers: any = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('auth_token') || localStorage.getItem('token') || localStorage.getItem('access_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    try {
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!res.ok) {
        let errText = '';
        try { errText = JSON.stringify(await res.json()); } catch { errText = await res.text().catch(() => ''); }
        throw new Error(`Failed to create compte: HTTP ${res.status} ${errText}`);
      }
      return await res.json();
    } catch (e) {
      console.error('createCompte error', e);
      throw e;
    }
  }

  private getHeaders() {
    // Try multiple possible token keys
    const token = localStorage.getItem('auth_token') || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('access_token');
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async findAll(baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    const res = await fetch(url, { method: 'GET', headers });
    if (!res.ok) {
      const errorText = res.status === 401 
        ? 'Authentication required. Please login first.'
        : `HTTP ${res.status}`;
      throw new Error(errorText);
    }
    return res.json();
  }

  async findById(id: number | string, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    
    console.log(`[FIND_BY_ID] 🔍 Recherche de la facture ${id}...`);
    
    // Try to get the specific invoice by ID
    let res = await fetch(`${url}/${id}`, { method: 'GET', headers });
    
    // If 404, fallback to fetching all and filtering by ID (since backend might not have GET :id endpoint)
    if (!res.ok && res.status === 404) {
      console.log(`[FIND_BY_ID] ⚠️ 404, fallback vers la liste complète...`);
      res = await fetch(url, { method: 'GET', headers });
      if (!res.ok) {
        const errorText = res.status === 401
          ? 'Authentication required. Please login first.'
          : `HTTP ${res.status}`;
        throw new Error(errorText);
      }
      const allInvoices = await res.json();
      const invoice = Array.isArray(allInvoices)
        ? allInvoices.find((inv: any) =>
            String(inv.id) === String(id) ||
            String(inv.numero_facture) === String(id)
          )
        : null;

      if (!invoice) {
        console.error(`[FIND_BY_ID] ❌ Facture ${id} non trouvée dans la liste`);
        throw new Error(`Facture avec l'ID ${id} non trouvée`);
      }
      console.log(`[FIND_BY_ID] ✅ Facture trouvée dans la liste avec ${(invoice.factureArticles || []).length} factureArticles`);
      return invoice;
    }

    if (!res.ok) {
      const errorText = res.status === 401
        ? 'Authentication required. Please login first.'
        : `HTTP ${res.status}`;
      throw new Error(errorText);
    }
    
    const invoice = await res.json();
    console.log(`[FIND_BY_ID] ✅ Facture chargée directement avec ${(invoice.factureArticles || []).length} factureArticles`);
    if (invoice.factureArticles && invoice.factureArticles.length > 0) {
      console.log(`[FIND_BY_ID] Détails:`, invoice.factureArticles.map((fa: any) => ({
        id: fa.id,
        description: fa.description,
        quantite: fa.quantite
      })));
    }
    return invoice;
  }

  async deleteInvoice(id: number | string, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    try {
      const res = await fetch(`${url}/${id}`, { method: 'DELETE', headers });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status} ${txt}`);
      }
      return true;
    } catch (e) {
      console.error('Delete failed', e);
      throw e;
    }
  }

  // Finalize invoice (server-side)
  async finalizeInvoice(id: number | string, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    const res = await fetch(`${url}/${id}/finalize`, { method: 'POST', headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Finalize failed: HTTP ${res.status} ${txt}`);
    }
    return res.json();
  }

  // Publish invoice (assign number and freeze)
  async publishInvoice(id: number | string, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    const res = await fetch(`${url}/${id}/publish`, { method: 'POST', headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Publish failed: HTTP ${res.status} ${txt}`);
    }
    return res.json();
  }

  // Download PDF for an invoice; returns blob
  async downloadPdf(id: number | string, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const urlBase = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    const res = await fetch(`${urlBase}/${id}/pdf`, { method: 'GET', headers });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Download PDF failed: HTTP ${res.status} ${txt}`);
    }
    return res.blob();
  }

  async updateInvoice(id: number | string, dto: any, baseUrl = '/factures') {
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    try {
      // Use PATCH to update partial resources (matches backend implementation)
      const res = await fetch(`${url}/${id}`, { method: 'PATCH', headers, body: JSON.stringify(dto) });
      if (res.ok) return res.json();
      const txt = await res.text().catch(() => '');
      throw new Error(`Update failed: HTTP ${res.status} ${txt}`);
    } catch (e) {
      console.error('Update failed', e);
      throw e;
    }
  }

  /**
   * Recherche un compte par numéro SIRET.
   * Essaie l'endpoint `/comptes?siret=...` et renvoie le compte trouvé ou null.
   */
  async findCompteBySiret(siret: string, baseUrl = '/comptes') {
    if (!siret) return null;
    const API_BASE = (window as any).__env?.API_BASE;
    const url = API_BASE && typeof baseUrl === 'string' && baseUrl.startsWith('/') ? API_BASE + baseUrl : baseUrl;
    const headers = this.getHeaders();
    try {
      const res = await fetch(`${url}?siret=${encodeURIComponent(siret)}`, { method: 'GET', headers });
      if (!res.ok) {
        return null;
      }
      const data = await res.json();
      // L'API peut renvoyer un tableau ou un objet unique
      if (Array.isArray(data)) return data.length ? data[0] : null;
      return data || null;
    } catch (e) {
      console.warn('Compte lookup failed', e);
      return null;
    }
  }
}
