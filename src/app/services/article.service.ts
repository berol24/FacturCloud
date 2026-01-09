import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface Article {
  id: number;
  nom: string;
  code: string;
  unite: 'unite' | 'heure' | 'kg' | 'lot' | 'service';
  prix_unitaire: string;
  tva: string;
  actif: boolean;
  created_at: string;
  updated_at: string;
  client?: {
    id: number;
    nom: string;
  };
}

export interface HistoriqueArticle {
  id: number;
  description: string;
  date: string;
  article?: Article;
  user?: {
    id: number;
    email: string;
  };
}

export interface CreateArticleDto {
  nom: string;
  code: string;
  unite: 'unite' | 'heure' | 'kg' | 'lot' | 'service';
  prix_unitaire: number;
  tva: number;
  actif: boolean;
  clientId: number;
}

@Injectable({
  providedIn: 'root',
})
export class ArticleService {
  private get apiUrl(): string {
    return environment.production 
      ? `${environment.apiUrl}/articles` 
      : '/articles'; // Utiliser le proxy en développement
  }
  private authService = inject(AuthService);

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  // CRUD Articles
  getArticles(): Observable<Article[]> {
    return this.http.get<Article[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getArticleById(id: number): Observable<Article> {
    return this.http.get<Article>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  createArticle(article: CreateArticleDto): Observable<Article> {
    return this.http.post<Article>(this.apiUrl, article, { headers: this.getHeaders() });
  }

  updateArticle(id: number, article: Partial<CreateArticleDto>): Observable<Article> {
    return this.http.put<Article>(`${this.apiUrl}/${id}`, article, { headers: this.getHeaders() });
  }

  deleteArticle(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Historique
  getArticleHistorique(articleId: number): Observable<HistoriqueArticle[]> {
    return this.http.get<HistoriqueArticle[]>(`${this.apiUrl}/${articleId}/historique`, {
      headers: this.getHeaders()
    });
  }

  getAllHistorique(): Observable<HistoriqueArticle[]> {
    return this.http.get<HistoriqueArticle[]>(`${this.apiUrl}/historique`, {
      headers: this.getHeaders()
    });
  }
}

