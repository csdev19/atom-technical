import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { from, switchMap, catchError, of } from 'rxjs';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  // Skip auth for public endpoints (login, signup, health check, API info)
  const isPublicEndpoint = 
    req.url.includes('/auth/login') || 
    req.url.includes('/auth/signup') ||
    req.url.includes('/health') ||
    req.url.includes('/info');
  
  if (isPublicEndpoint) {
    const clonedReq = req.clone({
      setHeaders: {
        'Content-Type': 'application/json'
      }
    });
    return next(clonedReq);
  }

  return from(authService.getToken()).pipe(
    switchMap(token => {
      let clonedReq = req.clone({
        setHeaders: {
          'Content-Type': 'application/json'
        }
      });

      if (token) {
        clonedReq = clonedReq.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      }

      return next(clonedReq);
    }),
    catchError(error => {
      // If token retrieval fails, continue without token (will fail on protected routes)
      const clonedReq = req.clone({
        setHeaders: {
          'Content-Type': 'application/json'
        }
      });
      return next(clonedReq);
    })
  );
};
