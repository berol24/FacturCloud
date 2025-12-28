import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { CreateClient } from './pages/create-client/create-client';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'create-client', component: CreateClient },
];
