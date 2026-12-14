import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegisterAuthDto } from './dto/register-auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-register-code')
  sendRegisterCode(@Body() registerDto: RegisterAuthDto) {
    return this.authService.sendRegisterCode(registerDto);
  }

  @Post('register')
  register(@Body() body: { email: string; code: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() loginDto: LoginAuthDto) {
    return this.authService.login(loginDto);
  }

  @Post('change-password')
  changePassword(
    @Body() body: { email: string; currentPassword: string; newPassword: string },
  ) {
    return this.authService.changePassword(
      body.email,
      body.currentPassword,
      body.newPassword,
    );
  }

  @Post('forgot-password')
  forgotPassword(@Body() body: { email: string }) {
    return this.authService.sendResetCode(body.email);
  }

  @Post('reset-password')
  resetPassword(
    @Body() body: { email: string; code: string; newPassword: string },
  ) {
    return this.authService.resetPassword(body.email, body.code, body.newPassword);
  }
}