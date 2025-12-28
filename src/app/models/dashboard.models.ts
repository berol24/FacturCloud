export interface DashboardStats {
  draftInvoices: number;
  publishedInvoices: number;
  totalClientsCount: number;
  unpaidInvoices: number;
  monthlyTotal: number;
}

export interface Invoice {
  id: number;
  numeroFacture: string;
  etat: 'brouillon' | 'finalise' | 'publie' | 'annule';
  paidStatus: 'non_paye' | 'partiellement_paye' | 'paye';
  dateEmission: Date;
  totalTTC: number;
  totalHT: number;
  totalTVA: number;
  devise: string;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface InvoiceStateBreakdown {
  state: string;
  count: number;
  percentage: number;
}
