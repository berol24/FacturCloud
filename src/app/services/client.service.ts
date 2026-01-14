import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ClientCreateDto {
  // Informations User (étape 1)
  prenom: string;
  nom: string;
  email: string;
  password: string;
  // Informations Client (étapes 2 & 3)
  nomClient: string;
  emailClient?: string;
  editeur_facture?: boolean;
  siret?: string | null;
  raison_sociale?: string | null;
  adresse_ligne1?: string | null;
  adresse_ligne2?: string | null;
  code_postal?: string | null;
  ville?: string | null;
  pays?: string | null;
  commentaire?: string | null;
  iban?: string | null;
  bic?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private get apiUrl(): string {
    // Utiliser systématiquement l'URL absolue pour éviter les requêtes relatives en prod
    return `${environment.apiUrl}/clients`;
  }

  constructor(private http: HttpClient) {}

  createClient(client: ClientCreateDto): Observable<any> {
    // Mapper les champs pour correspondre au backend
    const payload = {
      prenom: client.prenom,
      nom: client.nom,
      userEmail: client.email, // ← Le backend attend "userEmail"
      password: client.password,
      nomClient: client.nomClient,
      clientEmail: client.emailClient, // ← Le backend attend "clientEmail"
      editeur_facture: client.editeur_facture,
      siret: client.siret,
      raison_sociale: client.raison_sociale,
      adresse_ligne1: client.adresse_ligne1,
      adresse_ligne2: client.adresse_ligne2,
      code_postal: client.code_postal,
      ville: client.ville,
      pays: client.pays,
      commentaire: client.commentaire,
      iban: client.iban,
      bic: client.bic,
    };

    console.log('Payload envoyé au backend:', payload);
    return this.http.post(this.apiUrl, payload);
  }
}
