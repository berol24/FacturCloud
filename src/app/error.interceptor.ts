import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ErrorHandlerUtil } from './utils/error-handler.util';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Log error for debugging
      console.error('HTTP Error:', error);
      
      // Format the error using our utility
      const formattedError = ErrorHandlerUtil.formatError(error);
      
      // Log formatted error details
      if (formattedError.additionalInfo && Object.keys(formattedError.additionalInfo).length > 0) {
        console.error('Additional error info:', formattedError.additionalInfo);
      }
      
      // Re-throw the error so components can handle it
      return throwError(() => ({
        ...error,
        formattedError
      }));
    })
  );
};
