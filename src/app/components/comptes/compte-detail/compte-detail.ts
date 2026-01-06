import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComptesService } from '../../../services/comptes.service';
import { Compte } from '../../../models/compte.models';
import { ModalService } from '../../../services/modal.service';
import { ModalComponent } from '../../modal/modal.component';

@Component({
  selector: 'app-compte-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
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

  // Formulaire édition contact
  editingContactId: number | null = null;
  editContactData = {
    nom: '',
    email: '',
    telephone: ''
  };

  modalState = { isOpen: false, options: null as any };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private comptesService: ComptesService,
    private cdr: ChangeDetectorRef,
    private location: Location,
    public modalService: ModalService
  ) {
    this.modalService.modal$.subscribe(state => {
      this.modalState = state;
      this.cdr.detectChanges();
    });
  }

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
        console.log('[CompteDetail] Compte chargé:', compte);
        console.log('[CompteDetail] Raison sociale:', compte.raisonSociale);
        console.log('[CompteDetail] SIRET:', compte.numeroSiret);
        console.log('[CompteDetail] Email:', compte.email);
        console.log('[CompteDetail] Téléphone:', compte.telephone);
        this.compte = compte;
        this.loadContacts(id);
        this.loadFactures(id);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.error = 'Erreur lors du chargement du compte';
        console.error('Error loading compte:', err);
        console.error('Error details:', err.error);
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
    if (!this.compte) {
      this.modalService.error('Erreur', 'Compte non trouvé');
      return;
    }

    // Nettoyer les données (trim)
    const contactData = {
      nom: this.newContact.nom.trim(),
      email: this.newContact.email.trim(),
      telephone: this.newContact.telephone.trim()
    };

    // Vérifier que tous les champs sont remplis
    if (!contactData.nom || !contactData.email || !contactData.telephone) {
      this.modalService.warning('Champs requis', 'Veuillez remplir tous les champs');
      return;
    }

    // Valider l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactData.email)) {
      this.modalService.warning('Email invalide', 'Veuillez entrer un email valide (exemple: nom@example.com)');
      return;
    }

    console.log('[CompteDetail] Ajout contact avec données:', contactData);

    this.comptesService.addContact(this.compte.id, contactData).subscribe({
      next: (response) => {
        console.log('[CompteDetail] Contact ajouté avec succès:', response);
        this.loadContacts(this.compte!.id);
        this.toggleAddContact();
        this.modalService.success('Succès', 'Contact ajouté avec succès');
      },
      error: (err: any) => {
        console.error('[CompteDetail] Erreur lors de l\'ajout du contact:', err);
        console.error('[CompteDetail] Status:', err.status);
        console.error('[CompteDetail] Message:', err.error?.message || err.message);
        console.error('[CompteDetail] Error details:', err.error);
        
        // Extraire le message d'erreur
        let errorMessage = 'Erreur lors de l\'ajout du contact';
        if (err.error) {
          if (Array.isArray(err.error.message)) {
            errorMessage = err.error.message.join(', ');
          } else if (err.error.message) {
            errorMessage = err.error.message;
          } else if (typeof err.error === 'string') {
            errorMessage = err.error;
          }
        }
        
        this.modalService.error('Erreur', errorMessage);
      },
    });
  }

  startEditContact(contact: any) {
    this.editingContactId = contact.id;
    this.editContactData = {
      nom: contact.nom,
      email: contact.email,
      telephone: contact.telephone
    };
  }

  cancelEditContact() {
    this.editingContactId = null;
    this.editContactData = { nom: '', email: '', telephone: '' };
  }

  saveContact(contactId: number) {
    if (!this.compte) return;

    this.comptesService.updateContact(this.compte.id, contactId, this.editContactData).subscribe({
      next: () => {
        this.loadContacts(this.compte!.id);
        this.cancelEditContact();
        this.modalService.success('Succès', 'Contact modifié avec succès');
      },
      error: (err: any) => {
        this.modalService.error('Erreur', 'Erreur lors de la modification du contact');
        console.error('Error updating contact:', err);
      },
    });
  }

  deleteContact(contactId: number) {
    if (!this.compte) return;

    const confirmed = confirm('Êtes-vous sûr de vouloir supprimer ce contact ?');
    if (!confirmed) return;

    this.comptesService.deleteContact(this.compte.id, contactId).subscribe({
      next: () => {
        this.loadContacts(this.compte!.id);
        this.modalService.success('Succès', 'Contact supprimé avec succès');
      },
      error: (err: any) => {
        this.modalService.error('Erreur', 'Erreur lors de la suppression du contact');
        console.error('Error deleting contact:', err);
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
            this.modalService.success('Succès', 'Compte supprimé avec succès');
            this.router.navigate(['/comptes']);
          },
          error: (err: any) => {
            this.modalService.error('Erreur', 'Erreur lors de la suppression du compte');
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
