import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ComptesService } from '../../services/comptes.service';
import { Compte, CompteFilters, ComptesResponse } from '../../models/compte.models';

@Component({
  selector: 'app-comptes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comptes.component.html',
  styleUrls: ['./comptes.component.css'],
})
export class ComptesComponent implements OnInit {
  constructor(
    private comptesService: ComptesService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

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

    console.log('Loading comptes with filters:', this.filters);
    this.comptesService.getComptes(this.filters).subscribe({
      next: (response: ComptesResponse) => {
        console.log('Comptes loaded successfully:', response);
        this.comptes = response.data;
        this.total = response.total;
        this.totalPages = response.totalPages;
        this.loading = false;
        console.log('Loading set to false, comptes length:', this.comptes.length);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading comptes:', err);
        this.error = 'Erreur lors du chargement des comptes';
        this.loading = false;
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
          alert('Erreur lors de la modification du statut');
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
          alert('Erreur lors de la suppression du compte');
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
