import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(body: { email: string; password: string }) {
    const existingUser = await this.usersService.findByEmail(body.email);

    if (existingUser) throw new UnauthorizedException('Email already in use');

    const user = await this.usersService.create(body);
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(email: string, password: string, res: Response) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const validUser = await bcrypt.compare(password, user.password);
    if (!validUser) throw new UnauthorizedException('Invalid credentials!');

    const payload = { sub: user.id, role: user.role };

    // ✅ Use ConfigService consistently
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    // ✅ Set cookie on the response object
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: this.configService.get('NODE_ENV') === 'production', // ✅ Use ConfigService here too
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { accessToken };
  }

  async refreshAccessToken(user: any, res: Response): Promise<{}> {
    const payload = { sub: user.userId, role: user.role }; // ✅ Fixed: user.userId not user.id

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'), // ✅ Use ConfigService
      expiresIn: '15m',
    });

    return { accessToken };
  }
}
