import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import { UsersService } from '../users/users.service';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegisterAuthDto } from './dto/register-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private createTransporter() {
    return nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.MAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async sendMail(
    to: string,
    subject: string,
    title: string,
    greetingName: string,
    code: string,
  ) {
    try {
      const transporter = this.createTransporter();
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.MAIL_USER,
        to,
        subject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #1d4ed8; margin-top: 0;">${title}</h2>
            <p>Hola <strong>${greetingName}</strong>,</p>
            <p>Tu código de verificación es:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #f1f5f9; border-radius: 8px; color: #0f172a; margin: 18px 0;">
              ${code}
            </div>
            <p style="font-size: 13px; color: #64748b;">Este código caduca en 15 minutos. Si no solicitaste esto, ignora este correo.</p>
          </div>
        `,
      });
    } catch {
      throw new InternalServerErrorException(
        'No se pudo enviar el correo real. Revisa MAIL_USER y MAIL_PASS en Backend/.env.',
      );
    }
  }

  async sendRegisterCode(registerDto: RegisterAuthDto) {
    const existing = await this.usersService.findByEmail(registerDto.email);
    if (existing && existing.password && !existing.verifyCode) {
      throw new BadRequestException('Ya existe una cuenta registrada con ese correo');
    }

    const code = this.generateCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const rol = (registerDto as any).rol || 'usuario';

    if (existing) {
      await this.usersService.update(existing.id, {
        pendingNombre: registerDto.nombre,
        pendingApellido: registerDto.apellido,
        pendingPassword: hashedPassword,
        pendingRol: rol,
        verifyCode: code,
        verifyCodeExpires: expires,
      });
    } else {
      await this.usersService.create({
        nombre: registerDto.nombre,
        apellido: registerDto.apellido,
        email: registerDto.email,
        password: hashedPassword,
        rol,
        pendingNombre: registerDto.nombre,
        pendingApellido: registerDto.apellido,
        pendingPassword: hashedPassword,
        pendingRol: rol,
        verifyCode: code,
        verifyCodeExpires: expires,
      });
    }

    await this.sendMail(
      registerDto.email,
      'Verifica tu correo - Sistema de Ventas',
      'Verificación de cuenta nueva',
      registerDto.nombre,
      code,
    );

    return {
      message: 'Te enviamos un código de 6 dígitos a tu correo. Ingrésalo para activar tu cuenta.',
    };
  }

  async register(data: { email: string; code: string }) {
    const user = await this.usersService.findByEmail(data.email);
    if (!user || !user.verifyCode) {
      throw new BadRequestException('Primero solicita el código de verificación para este correo');
    }

    if (user.verifyCode !== data.code?.trim()) {
      throw new BadRequestException('El código de verificación es incorrecto');
    }

    if (!user.verifyCodeExpires || new Date() > new Date(user.verifyCodeExpires)) {
      throw new BadRequestException('El código ha expirado. Solicita uno nuevo.');
    }

    await this.usersService.update(user.id, {
      nombre: user.pendingNombre || user.nombre,
      apellido: user.pendingApellido || user.apellido,
      password: user.pendingPassword || user.password,
      rol: user.pendingRol || user.rol || 'usuario',
      pendingNombre: null,
      pendingApellido: null,
      pendingPassword: null,
      pendingRol: null,
      verifyCode: null,
      verifyCodeExpires: null,
    });

    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.pendingRol || user.rol,
    };

    return {
      message: '¡Correo verificado y cuenta creada con éxito!',
      user: {
        id: user.id,
        nombre: user.pendingNombre || user.nombre,
        apellido: user.pendingApellido || user.apellido,
        email: user.email,
        rol: user.pendingRol || user.rol,
      },
      access_token: this.jwtService.sign(payload),
    };
  }

  async login(loginDto: LoginAuthDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || user.verifyCode) {
      throw new UnauthorizedException('Usuario o correo no encontrado o pendiente de verificar');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.rol,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        rol: user.rol,
      },
    };
  }

  async changePassword(email: string, currentPassword: string, newPassword: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('La nueva contraseña debe tener al menos 6 caracteres');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.update(user.id, { password: hashedPassword });

    return { message: 'Contraseña actualizada correctamente' };
  }

  async sendResetCode(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('No existe un usuario registrado con ese correo');
    }

    const code = this.generateCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await this.usersService.update(user.id, {
      resetCode: code,
      resetCodeExpires: expires,
    });

    await this.sendMail(
      user.email,
      'Código para recuperar contraseña - Sistema de Ventas',
      'Recuperación de contraseña',
      user.nombre,
      code,
    );

    return { message: 'Código enviado a tu correo. Revisa tu bandeja de entrada o spam.' };
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('No existe un usuario con ese correo');
    }

    if (!user.resetCode || user.resetCode !== code?.trim()) {
      throw new BadRequestException('El código de verificación es incorrecto');
    }

    if (!user.resetCodeExpires || new Date() > new Date(user.resetCodeExpires)) {
      throw new BadRequestException('El código ha expirado. Solicita uno nuevo.');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('La nueva contraseña debe tener al menos 6 caracteres');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.update(user.id, {
      password: hashedPassword,
      resetCode: null,
      resetCodeExpires: null,
    });

    return { message: 'Contraseña restablecida con éxito' };
  }
}