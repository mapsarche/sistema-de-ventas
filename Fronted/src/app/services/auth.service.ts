import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id?: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/auth';
  private tokenKey = 'auth_token';
  private legacyTokenKey = 'access_token';
  private userKey = 'auth_user';
  private rememberKey = 'remember_credentials';

  constructor(private http: HttpClient) {}

  private extractToken(res: any): string | null {
    return (
      res?.access_token ??
      res?.token ??
      res?.data?.access_token ??
      res?.data?.token ??
      null
    );
  }

  private extractUser(res: any): AuthUser | null {
    return res?.user ?? res?.data?.user ?? null;
  }

  login(
    credentials: { email: string; password: string },
    rememberMe: boolean = false,
  ): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        const token = this.extractToken(res);
        if (token) {
          localStorage.setItem(this.tokenKey, token);
          localStorage.setItem(this.legacyTokenKey, token);
        }

        const user = this.extractUser(res);
        if (user) {
          localStorage.setItem(this.userKey, JSON.stringify(user));
        }

        if (rememberMe) {
          localStorage.setItem(
            this.rememberKey,
            JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          );
        } else {
          localStorage.removeItem(this.rememberKey);
        }
      }),
    );
  }

  sendRegisterCode(data: {
    nombre: string;
    apellido: string;
    email: string;
    password: string;
    rol?: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/send-register-code`, data);
  }

  verifyAndRegister(data: { email: string; code: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, data);
  }

  changePassword(data: {
    email: string;
    currentPassword: string;
    newPassword: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/change-password`, data);
  }

  sendResetCode(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(data: {
    email: string;
    code: string;
    newPassword: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, data);
  }

  getSavedCredentials(): { email: string; password: string } | null {
    const raw = localStorage.getItem(this.rememberKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  getCurrentUser(): AuthUser | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return (
      localStorage.getItem(this.tokenKey) ||
      localStorage.getItem(this.legacyTokenKey)
    );
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.legacyTokenKey);
    localStorage.removeItem(this.userKey);
  }
}