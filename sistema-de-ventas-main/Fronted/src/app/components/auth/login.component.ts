// src/app/auth/components/login/login.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div style="max-width: 380px; margin: 60px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2>Iniciar sesión</h2>
      <form [formGroup]="loginForm" (ngSubmit)="funIngresar()">
        <div style="margin-bottom: 12px;">
          <label>Correo:</label>
          <input type="email" formControlName="email" style="width: 100%; padding: 8px;" />
        </div>
        <div style="margin-bottom: 12px;">
          <label>Contraseña:</label>
          <input type="password" formControlName="password" style="width: 100%; padding: 8px;" />
        </div>
        <button type="submit" [disabled]="loginForm.invalid" style="padding: 8px 16px;">
          Ingresar
        </button>
      </form>
      <p *ngIf="errorMsg" style="color: red; margin-top: 10px;">{{ errorMsg }}</p>
    </div>
  `,
})
export class LoginComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  errorMsg = '';

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  funIngresar(): void {
    if (this.loginForm.invalid) return;
    this.errorMsg = '';

    this.http
      .post<any>('http://localhost:3000/auth/login', this.loginForm.value)
      .subscribe({
        next: (res) => {
          if (res?.token) {
            localStorage.setItem('access_token', res.token);
          }
          this.router.navigate(['/admin']);
        },
        error: (err) => {
          console.error('Error en login:', err);
          this.errorMsg = 'Credenciales inválidas o error de conexión.';
        },
      });
  }
}