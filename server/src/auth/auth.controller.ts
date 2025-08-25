import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: { email: string; password: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }, res: any) {
    return this.authService.login(body.email, body.password, res);
  }

  @Post('refresh')
  refresh(@Req() req, @Res({ passthrough: true }) res: Response) {
    return this.authService.refreshAccessToken(req.user, res);
  }
}
