import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ComptesService } from '../../services/comptes.service';
import { Compte, CompteFilters, ComptesResponse } from '../../models/compte.models';
import { ModalService } from '../../services/modal.service';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-comptes',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './comptes.component.html',
  styleUrls: ['./comptes.component.css'],
})
export class ComptesComponent implements OnInit {
  modalState = { isOpen: false, options: null as any };

  constructor(
    private comptesService: ComptesService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    public modalService: ModalService
  ) {
    this.modalService.modal$.subscribe(state => {
      this.modalState = state;
      this.cdr.detectChanges();
    });
  }

  comptes: Compte[] = [];
  loading = false;
  error: string | null = null;

  // Filters
  filters: CompteFilters = {
    page: 1,
    limit: 10,
    search: '',
    ville: '',
    actif: undefined,
  };

  // Pagination
  total = 0;
  totalPages = 0;

  ngOnInit() {
    this.loadComptes();
  }

  loadComptes() {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    console.log('[ComptesComponent] Loading comptes with filters:', this.filters);
    this.comptesService.getComptes(this.filters).subscribe({
      next: (response: ComptesResponse) => {
        console.log('[ComptesComponent] Comptes loaded successfully:', response);
        this.comptes = response.data || [];
        this.total = response.total || 0;
        this.totalPages = response.totalPages || 0;
        this.loading = false;
        console.log('[ComptesComponent] Loading set to false, comptes length:', this.comptes.length);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[ComptesComponent] Error loading comptes:', err);
        
        // Messages d'erreur plus détaillés
        if (err.name === 'TimeoutError') {
          this.error = 'Le serveur met trop de temps à répondre. Vérifiez que le backend est démarré sur http://localhost:3000';
        } else if (err.status === 0) {
          this.error = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré sur http://localhost:3000';
        } else if (err.status === 401) {
          this.error = 'Authentification requise. Veuillez vous connecter.';
        } else if (err.status === 404) {
          this.error = 'Endpoint non trouvé. Vérifiez la configuration de l\'API.';
        } else {
          this.error = `Erreur lors du chargement des comptes: ${err.message || err.statusText || 'Erreur inconnue'}`;
        }
        
        this.loading = false;
        this.comptes = []; // Réinitialiser la liste en cas d'erreur
        this.cdr.detectChanges();
      },
    });
  }

  onFilterChange() {
    this.filters.page = 1; // Reset to first page on filter change
    this.loadComptes();
  }

  onPageChange(page: number) {
    this.filters.page = page;
    this.loadComptes();
  }

  onActifFilterChange(value: string) {
    if (value === 'all') {
      this.filters.actif = undefined;
    } else if (value === 'true') {
      this.filters.actif = true;
    } else if (value === 'false') {
      this.filters.actif = false;
    }
    this.onFilterChange();
  }

  toggleActif(compte: Compte) {
    if (confirm(`Voulez-vous ${compte.actif ? 'désactiver' : 'activer'} ce compte ?`)) {
      this.comptesService.toggleActif(compte.id).subscribe({
        next: () => {
          this.loadComptes();
        },
        error: (err: any) => {
          this.modalService.error('Erreur', 'Erreur lors de la modification du statut');
          console.error('Error toggling actif:', err);
        },
      });
    }
  }

  deleteCompte(compte: Compte) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le compte "${compte.raisonSociale}" ?`)) {
      this.comptesService.deleteCompte(compte.id).subscribe({
        next: () => {
          this.loadComptes();
        },
        error: (err: any) => {
          this.modalService.error('Erreur', 'Erreur lors de la suppression du compte');
          console.error('Error deleting compte:', err);
        },
      });
    }
  }

  viewCompte(compte: Compte) {
    this.router.navigate(['/comptes', compte.id]);
  }

  editCompte(compte: Compte) {
    this.router.navigate(['/comptes', compte.id, 'modifier']);
  }

  createCompte() {
    this.router.navigate(['/comptes/nouveau']);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  getActifLabel(actif: boolean): string {
    return actif ? 'Actif' : 'Inactif';
  }

  getActifClass(actif: boolean): string {
    return actif ? 'badge-success' : 'badge-inactive';
  }
}
