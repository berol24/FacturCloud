import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();
  const clientId = auth.getCurrentClientId();

  const headers: { [key: string]: string } = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (clientId) {
    headers['X-Current-Client-Id'] = clientId.toString();
  }

  if (Object.keys(headers).length > 0) {
    req = req.clone({
      setHeaders: headers,
    });
  }

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      // Ne jamais tenter de refresh sur les endpoints d'auth (évite les boucles)
      const isAuthEndpoint = req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
      if (isAuthEndpoint) {
        return throwError(() => error);
      }

      // Si 401 et qu'on a un refresh token: tenter un refresh, puis rejouer la requête
      if (error.status === 401 && auth.getRefreshToken()) {
        return from(auth.refreshTokensSingleFlight()).pipe(
          switchMap((tokens) => {
            if (!tokens?.access_token) {
              auth.logout();
              router.navigate(['/login']);
              return throwError(() => error);
            }

            const retryReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${tokens.access_token}`,
              },
            });

            return next(retryReq);
          }),
          catchError((refreshError) => {
            auth.logout();
            router.navigate(['/login']);
            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
