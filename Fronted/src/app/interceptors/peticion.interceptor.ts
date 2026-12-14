// src/app/interceptors/peticion.interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const peticionInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token =
    typeof localStorage !== 'undefined' ? localStorage.getItem('access_token') : null;

  const peticion = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('access_token');
        }
        router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    }),
  );
};