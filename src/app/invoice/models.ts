export interface Product {
  id?: string;
  articleId?: number;  // ID de l'article du catalogue (si le produit vient du catalogue)
  description: string;
  qty: number;
  unitPrice: number;
  unite?: string;  // Unité de mesure (unite, heure, kg, lot, service)
  tva?: number;  // Taux de TVA en pourcentage (ex: 20 pour 20%)
}

export interface Customer {
  // Informations de base (émetteur)
  name: string;
  address?: string;
  email?: string;
  vat?: string;
  clientId?: number;
  compteId?: number;
  
  // Informations Émetteur (Client)
  siret?: string;                 // SIRET de l'émetteur
  raison_sociale?: string;        // Raison sociale de l'émetteur
  adresse_ligne1?: string;        // Adresse ligne 1 de l'émetteur
  adresse_ligne2?: string;        // Adresse ligne 2 de l'émetteur
  code_postal?: string;           // Code postal de l'émetteur
  ville?: string;                 // Ville de l'émetteur
  pays?: string;                  // Pays de l'émetteur
  
  // Informations Destinataire (Compte)
  destinataire_facture?: string;  // Nom du destinataire de la facture
  compte_siret?: string;          // SIRET du destinataire
  compte_raison_sociale?: string; // Raison sociale du destinataire
  compte_adresse_ligne1?: string; // Adresse ligne 1 du destinataire
  compte_adresse_ligne2?: string; // Adresse ligne 2 du destinataire
  compte_code_postal?: string;    // Code postal du destinataire
  compte_ville?: string;          // Ville du destinataire
  compte_pays?: string;           // Pays du destinataire
  
  // Informations complémentaires
  commentaire?: string;           // Commentaire
  
  // Coordonnées bancaires (Émetteur)
  iban?: string;                  // IBAN de l'émetteur
  bic?: string;                   // BIC de l'émetteur
}

export interface Invoice {
  id?: number;
  date?: string;
  date_emission?: string;
  customer: Customer;
  products: Product[];
  payment?: string;
  notes?: string;
  subtotal: number;
  tax: number;
  total: number;
}
