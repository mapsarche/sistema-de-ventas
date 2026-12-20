import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, AuthUser } from '../../services/auth.service';
import { PrimengModule } from '../../primeng/primeng.module';

type AuthMode = 'login' | 'register' | 'change-password' | 'reset-password';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimengModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css',
})
export class AuthComponent implements OnInit {
  mode: AuthMode = 'login';
  loading = false;
  sendingCode = false;
  errorMsg = '';
  successMsg = '';

  registerCodeSent = false;
  resetCodeSent = false;

  showPassword = false;
  showCurrentPassword = false;
  showNewPassword = false;
  rememberMe = false;

  currentUser: AuthUser | null = null;

  loginForm = {
    email: '',
    password: '',
  };

  registerForm = {
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    confirmPassword: '',
    rol: 'usuario',
    code: '',
  };

  changePassForm = {
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  };

  resetPassForm = {
    email: '',
    code: '',
    newPassword: '',
    confirmNewPassword: '',
  };

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/productos']);
      return;
    }

    if (this.currentUser?.email) {
      this.changePassForm.email = this.currentUser.email;
    }

    const saved = this.authService.getSavedCredentials();
    if (saved) {
      this.loginForm.email = saved.email;
      this.loginForm.password = saved.password;
      this.rememberMe = true;
    }
  }

  switchMode(newMode: AuthMode): void {
    this.mode = newMode;
    this.errorMsg = '';
    this.successMsg = '';
    if (newMode === 'change-password' && this.currentUser?.email) {
      this.changePassForm.email = this.currentUser.email;
    }
  }

  get passwordStrength(): { label: string; level: number; color: string } {
    const p =
      this.mode === 'register'
        ? this.registerForm.password
        : this.mode === 'change-password'
          ? this.changePassForm.newPassword
          : this.resetPassForm.newPassword;

    if (!p) return { label: 'Sin contraseña', level: 0, color: '#cbd5e1' };
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) return { label: 'Débil', level: 33, color: '#ef4444' };
    if (score === 2) return { label: 'Media', level: 66, color: '#f59e0b' };
    return { label: 'Fuerte', level: 100, color: '#10b981' };
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  onLogin(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.loginForm.email.trim() || !this.isValidEmail(this.loginForm.email)) {
      this.errorMsg = 'Ingresa un correo electrónico válido.';
      return;
    }
    if (!this.loginForm.password) {
      this.errorMsg = 'Ingresa tu contraseña.';
      return;
    }

    this.loading = true;
    this.authService
      .login(
        {
          email: this.loginForm.email.trim(),
          password: this.loginForm.password,
        },
        this.rememberMe,
      )
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (!this.authService.getToken()) {
            this.errorMsg =
              'El servidor respondió sin token de sesión. Revisa la respuesta de /auth/login.';
            return;
          }
          this.currentUser =
            res?.user || res?.data?.user || this.authService.getCurrentUser();
          this.successMsg = `¡Bienvenido, ${this.currentUser?.nombre || this.loginForm.email}!`;
          this.router.navigateByUrl('/productos');
        },
        error: (err: any) => {
          this.loading = false;
          this.errorMsg =
            err?.error?.message || 'Credenciales inválidas. Revisa tu correo y contraseña.';
        },
      });
  }

  onSendRegisterCode(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.registerForm.nombre.trim() || !this.registerForm.apellido.trim()) {
      this.errorMsg = 'Completa tu nombre y apellido.';
      return;
    }
    if (!this.isValidEmail(this.registerForm.email)) {
      this.errorMsg = 'Ingresa un correo electrónico válido.';
      return;
    }
    if (this.registerForm.password.length < 6) {
      this.errorMsg = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }
    if (this.registerForm.password !== this.registerForm.confirmPassword) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      return;
    }

    this.sendingCode = true;
    this.authService
      .sendRegisterCode({
        nombre: this.registerForm.nombre.trim(),
        apellido: this.registerForm.apellido.trim(),
        email: this.registerForm.email.trim(),
        password: this.registerForm.password,
        rol: this.registerForm.rol,
      })
      .subscribe({
        next: (res) => {
          this.sendingCode = false;
          this.registerCodeSent = true;
          this.successMsg =
            res?.message || 'Código enviado a tu correo. Escríbelo abajo para confirmar.';
        },
        error: (err: any) => {
          this.sendingCode = false;
          this.errorMsg = err?.error?.message || 'No se pudo enviar el código de verificación.';
        },
      });
  }

  onVerifyAndRegister(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.registerForm.code.trim() || this.registerForm.code.trim().length < 6) {
      this.errorMsg = 'Ingresa el código de 6 dígitos que llegó a tu correo.';
      return;
    }

    this.loading = true;
    this.authService
      .verifyAndRegister({
        email: this.registerForm.email.trim(),
        code: this.registerForm.code.trim(),
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.successMsg = res?.message || '¡Cuenta verificada y creada con éxito!';
          this.loginForm.email = this.registerForm.email.trim();
          this.loginForm.password = '';
          this.registerCodeSent = false;
          this.registerForm = {
            nombre: '',
            apellido: '',
            email: '',
            password: '',
            confirmPassword: '',
            rol: 'usuario',
            code: '',
          };
          setTimeout(() => this.switchMode('login'), 1000);
        },
        error: (err: any) => {
          this.loading = false;
          this.errorMsg = err?.error?.message || 'Código inválido o expirado.';
        },
      });
  }

  onChangePassword(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.isValidEmail(this.changePassForm.email)) {
      this.errorMsg = 'Ingresa un correo electrónico válido.';
      return;
    }
    if (!this.changePassForm.currentPassword) {
      this.errorMsg = 'Ingresa tu contraseña actual.';
      return;
    }
    if (this.changePassForm.newPassword.length < 6) {
      this.errorMsg = 'La nueva contraseña debe tener al menos 6 caracteres.';
      return;
    }
    if (this.changePassForm.newPassword !== this.changePassForm.confirmNewPassword) {
      this.errorMsg = 'La nueva contraseña y su confirmación no coinciden.';
      return;
    }

    this.loading = true;
    this.authService
      .changePassword({
        email: this.changePassForm.email.trim(),
        currentPassword: this.changePassForm.currentPassword,
        newPassword: this.changePassForm.newPassword,
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.successMsg = res?.message || 'Contraseña actualizada correctamente.';
          this.changePassForm.currentPassword = '';
          this.changePassForm.newPassword = '';
          this.changePassForm.confirmNewPassword = '';
        },
        error: (err: any) => {
          this.loading = false;
          this.errorMsg = err?.error?.message || 'No se pudo cambiar la contraseña.';
        },
      });
  }

  onSendResetCode(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.isValidEmail(this.resetPassForm.email)) {
      this.errorMsg = 'Ingresa el correo registrado de tu cuenta.';
      return;
    }

    this.sendingCode = true;
    this.authService.sendResetCode(this.resetPassForm.email.trim()).subscribe({
      next: (res) => {
        this.sendingCode = false;
        this.resetCodeSent = true;
        this.successMsg =
          res?.message || 'Código enviado a tu correo. Ingrésalo y escribe tu nueva clave.';
      },
      error: (err: any) => {
        this.sendingCode = false;
        this.errorMsg = err?.error?.message || 'No se pudo enviar el código de recuperación.';
      },
    });
  }

  onResetPassword(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.isValidEmail(this.resetPassForm.email)) {
      this.errorMsg = 'Ingresa el correo electrónico registrado.';
      return;
    }
    if (!this.resetPassForm.code.trim() || this.resetPassForm.code.trim().length < 6) {
      this.errorMsg = 'Ingresa el código de 6 dígitos enviado a tu correo.';
      return;
    }
    if (this.resetPassForm.newPassword.length < 6) {
      this.errorMsg = 'La nueva contraseña debe tener al menos 6 caracteres.';
      return;
    }
    if (this.resetPassForm.newPassword !== this.resetPassForm.confirmNewPassword) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      return;
    }

    this.loading = true;
    this.authService
      .resetPassword({
        email: this.resetPassForm.email.trim(),
        code: this.resetPassForm.code.trim(),
        newPassword: this.resetPassForm.newPassword,
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.successMsg =
            res?.message || 'Contraseña restablecida con éxito. Ya puedes iniciar sesión.';
          this.loginForm.email = this.resetPassForm.email.trim();
          this.resetCodeSent = false;
          this.resetPassForm = {
            email: '',
            code: '',
            newPassword: '',
            confirmNewPassword: '',
          };
          setTimeout(() => this.switchMode('login'), 1000);
        },
        error: (err: any) => {
          this.loading = false;
          this.errorMsg = err?.error?.message || 'No se pudo restablecer la contraseña.';
        },
      });
  }

  logout(): void {
    this.authService.logout();
    this.currentUser = null;
    this.successMsg = 'Sesión cerrada correctamente.';
    this.switchMode('login');
  }
}