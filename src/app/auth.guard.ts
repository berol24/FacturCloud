import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.getToken();
  if (token) {
    // ✅ Le filtrage par client est fait côté backend via le token JWT
    // Plus besoin de définir un clientId ici
    return true;
  }

  router.navigateByUrl('/');
  return false;
};
