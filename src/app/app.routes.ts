import { Routes } from '@angular/router';
import { LandingPageComponent } from './components/home/landing-page';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ComptesComponent } from './components/comptes/comptes.component';
import { CompteDetail } from './components/comptes/compte-detail/compte-detail';
import { CompteFormComponent } from './components/comptes/compte-form/compte-form';
import { Login } from './pages/login/login';
import { CreateClient } from './pages/create-client/create-client';
import { InvoiceWizardComponent } from './invoice/invoice-wizard.component';
import { InvoiceListComponent } from './invoice/invoice-list.component';
import { InvoiceDetailComponent } from './invoice/invoice-detail.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LandingPageComponent,
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'create-client',
    component: CreateClient,
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'comptes',
    component: ComptesComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'comptes/nouveau',
    component: CompteFormComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'comptes/:id/modifier',
    component: CompteFormComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'comptes/:id',
    component: CompteDetail,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'create-invoice',
    component: InvoiceWizardComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'invoices',
    component: InvoiceListComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'invoices/:id',
    component: InvoiceDetailComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
];
