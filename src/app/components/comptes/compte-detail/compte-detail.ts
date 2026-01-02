import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComptesService } from '../../../services/comptes.service';
import { Compte } from '../../../models/compte.models';

@Component({
  selector: 'app-compte-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './compte-detail.html',
  styleUrl: './compte-detail.css',
})
export class CompteDetail implements OnInit {
  compte: Compte | null = null;
  contacts: any[] = [];
  factures: any[] = [];
  loading = false;
  error: string | null = null;

  // Formulaire ajout contact
  showAddContact = false;
  newContact = {
    nom: '',
    email: '',
    telephone: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private comptesService: ComptesService,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCompteDetails(+id);
    }
  }

  loadCompteDetails(id: number) {
    this.loading = true;
    this.error = null;

    this.comptesService.getCompteById(id).subscribe({
      next: (compte: Compte) => {
        this.compte = compte;
        this.loadContacts(id);
        this.loadFactures(id);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement du compte';
        console.error('Error loading compte:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadContacts(compteId: number) {
    this.comptesService.getContacts(compteId).subscribe({
      next: (contacts: any[]) => {
        this.contacts = contacts;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading contacts:', err);
      },
    });
  }

  loadFactures(compteId: number) {
    this.comptesService.getFactures(compteId).subscribe({
      next: (factures: any[]) => {
        this.factures = factures;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading factures:', err);
      },
    });
  }

  toggleAddContact() {
    this.showAddContact = !this.showAddContact;
    if (!this.showAddContact) {
      this.resetContactForm();
    }
  }

  resetContactForm() {
    this.newContact = { nom: '', email: '', telephone: '' };
  }

  addContact() {
    if (!this.compte || !this.newContact.nom || !this.newContact.email || !this.newContact.telephone) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    this.comptesService.addContact(this.compte.id, this.newContact).subscribe({
      next: () => {
        this.loadContacts(this.compte!.id);
        this.toggleAddContact();
        alert('Contact ajouté avec succès');
      },
      error: (err: any) => {
        alert('Erreur lors de l\'ajout du contact');
        console.error('Error adding contact:', err);
      },
    });
  }

  goBack() {
    this.location.back();
  }

  editCompte() {
    if (this.compte?.id) {
      this.router.navigate(['/comptes', this.compte.id, 'modifier']);
    }
  }

  deleteCompte() {
    if (this.compte?.id) {
      const confirmed = confirm(`Êtes-vous sûr de vouloir supprimer le compte "${this.compte.raisonSociale}" ?`);
      if (confirmed) {
        this.comptesService.deleteCompte(this.compte.id).subscribe({
          next: () => {
            alert('Compte supprimé avec succès');
            this.router.navigate(['/comptes']);
          },
          error: (err: any) => {
            alert('Erreur lors de la suppression du compte');
            console.error('Error deleting compte:', err);
          },
        });
      }
    }
  }

  getActifLabel(actif: boolean): string {
    return actif ? 'Actif' : 'Inactif';
  }

  getActifClass(actif: boolean): string {
    return actif ? 'badge-success' : 'badge-inactive';
  }
}
