import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import type { Response, Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: { email: string; password: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res({ passthrough: true }) res: Response, // ✅ Added @Res decorator
  ) {
    return this.authService.login(body.email, body.password, res);
  }

  @UseGuards(AuthGuard('jwt-refresh')) // ✅ Add guard to protect refresh endpoint
  @Post('refresh')
  refresh(
    @Req() req: Request & { user: any }, // ✅ Better typing
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.refreshAccessToken(req.user, res);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('refresh_token', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });
  }
}
