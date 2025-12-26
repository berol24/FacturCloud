import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ComptesComponent } from './components/comptes/comptes.component';
import { CompteDetail } from './components/comptes/compte-detail/compte-detail';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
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
    path: 'comptes/:id',
    component: CompteDetail,
    // canActivate: [authGuard], // ⚠️ DÉSACTIVÉ pour tests
  },
];
