import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ArticleService, Article, HistoriqueArticle, CreateArticleDto } from '../../services/article.service';

@Component({
  selector: 'app-articles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './articles.component.html',
  styleUrl: './articles.component.css'
})
export class ArticlesComponent implements OnInit {
  // Données
  articles: Article[] = [];
  historique: HistoriqueArticle[] = [];
  
  // États
  loading = false;
  error: string | null = null;
  activeTab: 'articles' | 'historique' = 'articles';
  
  // Édition
  editingId: number | null = null;
  editData: Partial<CreateArticleDto> = {};

  constructor(
    private articleService: ArticleService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadArticles();
    this.loadHistorique();
  }

  loadArticles() {
    this.loading = true;
    this.articleService.getArticles().subscribe({
      next: (articles) => {
        this.articles = articles;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des articles';
        console.error('Error loading articles:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadHistorique() {
    this.articleService.getAllHistorique().subscribe({
      next: (historique) => {
        this.historique = historique;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading historique:', err);
      }
    });
  }

  switchTab(tab: 'articles' | 'historique') {
    this.activeTab = tab;
    if (tab === 'historique') {
      this.loadHistorique();
    }
  }

  startEdit(article: Article) {
    this.editingId = article.id;
    this.editData = {
      nom: article.nom,
      code: article.code,
      unite: article.unite as 'unite' | 'heure' | 'kg' | 'lot' | 'service',
      prix_unitaire: parseFloat(article.prix_unitaire),
      tva: parseFloat(article.tva),
      actif: article.actif
    };
  }

  cancelEdit() {
    this.editingId = null;
    this.editData = {};
  }

  saveEdit(articleId: number) {
    this.articleService.updateArticle(articleId, this.editData).subscribe({
      next: () => {
        this.loadArticles();
        this.loadHistorique();
        this.cancelEdit();
        alert('Article modifié avec succès');
      },
      error: (err) => {
        alert('Erreur lors de la modification de l\'article');
        console.error('Error updating article:', err);
      }
    });
  }

  deleteArticle(article: Article) {
    const confirmed = confirm(`Êtes-vous sûr de vouloir supprimer l'article "${article.nom}" ?`);
    if (!confirmed) return;

    this.articleService.deleteArticle(article.id).subscribe({
      next: () => {
        this.loadArticles();
        this.loadHistorique();
        alert('Article supprimé avec succès');
      },
      error: (err) => {
        alert('Erreur lors de la suppression de l\'article');
        console.error('Error deleting article:', err);
      }
    });
  }

  getUniteLabel(unite: string): string {
    const labels: Record<string, string> = {
      'unite': 'Unité',
      'heure': 'Heure',
      'kg': 'Kilogramme',
      'lot': 'Lot',
      'service': 'Service'
    };
    return labels[unite] || unite;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getActifClass(actif: boolean): string {
    return actif ? 'badge-success' : 'badge-inactive';
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}

