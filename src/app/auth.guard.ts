import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { DashboardService } from './services/dashboard.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const dashboard = inject(DashboardService);

  const token = auth.getToken();
  if (token) {
    const clientId = auth.getClientId();
    if (clientId !== null) {
      dashboard.setClientId(clientId);
    }
    return true;
  }

  router.navigateByUrl('/');
  return false;
};
