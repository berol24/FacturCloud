export interface Compte {
  id: number;
  raisonSociale: string;
  numeroSiret: string;
  adresse: string;
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  actif: boolean;
  dateCreation: Date;
  dateModification: Date;
}

export interface CompteFilters {
  page?: number;
  limit?: number;
  search?: string;
  ville?: string;
  actif?: boolean;
}

export interface ComptesResponse {
  data: Compte[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
