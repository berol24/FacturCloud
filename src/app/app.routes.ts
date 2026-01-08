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
import { UserManagementComponent } from './pages/user-management/user-management';
import { ArticlesComponent } from './pages/articles/articles.component';
import { ProfileComponent } from './pages/profile/profile';
import { CreateCompanyComponent } from './pages/create-company/create-company';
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
    canActivate: [authGuard],
  },
  {
    path: 'users', // 🆕 Nouvelle route
    component: UserManagementComponent,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
  {
    path: 'comptes',
    component: ComptesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'comptes/nouveau',
    component: CompteFormComponent,
    canActivate: [authGuard],
  },
  {
    path: 'comptes/:id/modifier',
    component: CompteFormComponent,
    canActivate: [authGuard],
  },
  {
    path: 'comptes/:id',
    component: CompteDetail,
    canActivate: [authGuard],
  },
  {
    path: 'create-invoice',
    component: InvoiceWizardComponent,
    canActivate: [authGuard],
  },
  {
    path: 'invoices',
    component: InvoiceListComponent,
    canActivate: [authGuard],
  },
  {
    path: 'invoices/:id',
    component: InvoiceDetailComponent,
    canActivate: [authGuard],
  },
  {
    path: 'articles',
    component: ArticlesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard],
  },
  {
    path: 'create-company',
    component: CreateCompanyComponent,
    canActivate: [authGuard],
  },
];
