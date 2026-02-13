// src/auth/auth.controller.ts
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
//import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { AccessTokenGuard } from './guards/access-token.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { Throttle } from '@nestjs/throttler';

interface JwtRequest extends Request {
  user: {
    userId?: number;
    sub?: number;
    email: string;
    role?: string;
    refreshToken?: string;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  signup(@Body() dto: AuthDto) {
    return this.authService.signUp(dto);
  }

  // จำกัดการยิง signin เพื่อลด brute force
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('signin')
  signin(@Body() dto: AuthDto) {
    return this.authService.signIn(dto);
  }

  //@UseGuards(AuthGuard('jwt'))
  @UseGuards(AccessTokenGuard)
  @Get('profile')
  getProfile(@Req() req: JwtRequest) {
    return req.user;
  }
  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  refresh(@Req() req: JwtRequest) {
    const { sub: userId, email, role, refreshToken } = req.user;
    return this.authService.refreshTokens(
      userId!.toString(),
      email,
      role!,
      refreshToken!,
    );
  }

  @UseGuards(AccessTokenGuard)
  @Post('logout')
  logout(@Req() req: JwtRequest) {
    return this.authService.logout(req.user.userId!.toString());
  }
}
