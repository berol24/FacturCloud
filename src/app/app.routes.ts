import { Routes } from '@angular/router';
import { InvoiceWizardComponent } from './invoice/invoice-wizard.component';
import { InvoiceListComponent } from './invoice/invoice-list.component';
import { InvoiceDetailComponent } from './invoice/invoice-detail.component';
import { LoginComponent } from './auth/login.component';

export const routes: Routes = [
	{ path: 'login', component: LoginComponent },
	{ path: '', component: InvoiceListComponent },
	{ path: 'create-invoice', component: InvoiceWizardComponent },
	{ path: 'invoices/:id', component: InvoiceDetailComponent },
	{ path: '**', redirectTo: '' }
];
