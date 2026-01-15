import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface Payment {
  id?: number;
  factureId: number;
  date: string;
  moyen: 'cheque' | 'virement' | 'carte' | 'autre';
  montant: number;
  reference: string;
  created_at?: string;
}

export interface PaymentInfo {
  factureId: number;
  numero_facture: string;
  total_ttc: number;
  total_paye: number;
  montant_restant: number;
  paid_status: 'non_paye' | 'partiellement_paye' | 'paye';
  paid_date: string | null;
  paiements: Payment[];
}

export interface CreatePaymentDto {
  factureId: number;
  date: string;
  moyen: 'cheque' | 'virement' | 'carte' | 'autre';
  montant: number;
  reference: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private getApiBase(): string {
    return environment.apiUrl;
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  /**
   * Récupère les informations de paiement d'une facture
   */
  getPaymentInfo(factureId: number): Promise<PaymentInfo> {
    const url = `${this.getApiBase()}/paiements/info/${factureId}`;
    return firstValueFrom(
      this.http.get<PaymentInfo>(url, { headers: this.getHeaders() })
    );
  }

  /**
   * Récupère tous les paiements d'une facture
   */
  getPaymentsByFacture(factureId: number): Promise<Payment[]> {
    const url = `${this.getApiBase()}/paiements/facture/${factureId}`;
    return firstValueFrom(
      this.http.get<Payment[]>(url, { headers: this.getHeaders() })
    );
  }

  /**
   * Crée un nouveau paiement
   */
  createPayment(payment: CreatePaymentDto): Promise<Payment> {
    const url = `${this.getApiBase()}/paiements`;
    return firstValueFrom(
      this.http.post<Payment>(url, payment, { headers: this.getHeaders() })
    );
  }

  /**
   * Supprime un paiement
   */
  deletePayment(paymentId: number): Promise<void> {
    const url = `${this.getApiBase()}/paiements/${paymentId}`;
    return firstValueFrom(
      this.http.delete<void>(url, { headers: this.getHeaders() })
    );
  }

  /**
   * Met à jour manuellement l'état de paiement d'une facture
   */
  updatePaymentStatus(
    factureId: number,
    paidStatus: 'non_paye' | 'partiellement_paye' | 'paye',
    paidDate?: string
  ): Promise<any> {
    const url = `${this.getApiBase()}/paiements/facture/${factureId}/status`;
    return firstValueFrom(
      this.http.patch(url, { paid_status: paidStatus, paid_date: paidDate }, { headers: this.getHeaders() })
    );
  }
}
