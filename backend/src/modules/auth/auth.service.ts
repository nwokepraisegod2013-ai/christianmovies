import {
  Injectable, UnauthorizedException, ConflictException,
  BadRequestException, Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../../database/prisma.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { OAuthDto } from './dto/oauth.dto';
import type { User } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly REFRESH_TOKEN_TTL_DAYS = 30;
  private readonly BCRYPT_ROUNDS = 12;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  // ─── Register ───────────────────────────────────────────────────────────────

  async register(dto: RegisterDto, ipAddress?: string): Promise<AuthResponse> {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('An account with this email already exists.');

    const hashedPassword = await bcrypt.hash(dto.password, this.BCRYPT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    });

    this.logger.log(`New user registered: ${user.email}`);
    return this.generateTokenPair(user, ipAddress);
  }

  // ─── Login ───────────────────────────────────────────────────────────────────

  async login(user: User, ipAddress?: string, deviceInfo?: DeviceInfo): Promise<AuthResponse> {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), lastLoginIp: ipAddress },
    });

    // Enforce device limit (max 5 active sessions)
    await this.enforceSessionLimit(user.id);

    return this.generateTokenPair(user, ipAddress, deviceInfo);
  }

  // ─── Validate Credentials ────────────────────────────────────────────────────

  async validateCredentials(email: string, password: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.password) return null;

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return null;
    if (!user.isActive) throw new UnauthorizedException('Account is suspended.');

    return user;
  }

  // ─── OAuth ───────────────────────────────────────────────────────────────────

  async handleOAuth(dto: OAuthDto, ipAddress?: string): Promise<AuthResponse> {
    // Check if OAuth account exists
    const existing = await this.prisma.oAuthAccount.findUnique({
      where: { provider_providerId: { provider: dto.provider, providerId: dto.providerId } },
      include: { user: true },
    });

    if (existing) {
      return this.login(existing.user, ipAddress);
    }

    // Check if email user exists (link accounts)
    let user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });

    if (!user) {
      const [firstName, ...rest] = (dto.name ?? '').split(' ');
      user = await this.prisma.user.create({
        data: {
          email: dto.email.toLowerCase(),
          firstName: firstName || dto.email.split('@')[0],
          lastName: rest.join(' ') || '',
          avatarUrl: dto.avatarUrl,
          isEmailVerified: true,
        },
      });
    }

    // Create OAuth account link
    await this.prisma.oAuthAccount.create({
      data: {
        userId: user.id,
        provider: dto.provider,
        providerId: dto.providerId,
      },
    });

    return this.login(user, ipAddress);
  }

  // ─── Refresh Token ───────────────────────────────────────────────────────────

  async refreshTokens(refreshToken: string): Promise<AuthResponse> {
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.isRevoked || tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    // Rotate refresh token (invalidate old, issue new)
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { isRevoked: true },
    });

    return this.generateTokenPair(tokenRecord.user, tokenRecord.ipAddress ?? undefined);
  }

  // ─── Logout ──────────────────────────────────────────────────────────────────

  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: { token: refreshToken, userId },
        data: { isRevoked: true },
      });
    } else {
      // Logout all devices
      await this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });
    }
  }

  // ─── Token Generation ─────────────────────────────────────────────────────────

  private async generateTokenPair(
    user: User,
    ipAddress?: string,
    deviceInfo?: DeviceInfo,
  ): Promise<AuthResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });

    const refreshTokenValue = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.REFRESH_TOKEN_TTL_DAYS);

    await this.prisma.refreshToken.create({
      data: {
        token: refreshTokenValue,
        userId: user.id,
        expiresAt,
        ipAddress,
        deviceId: deviceInfo?.deviceId,
        userAgent: deviceInfo?.userAgent,
      },
    });

    return {
      accessToken,
      refreshToken: refreshTokenValue,
      user: this.sanitizeUser(user),
    };
  }

  private async enforceSessionLimit(userId: string, maxSessions = 5): Promise<void> {
    const sessions = await this.prisma.refreshToken.findMany({
      where: { userId, isRevoked: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'asc' },
    });

    if (sessions.length >= maxSessions) {
      const toRevoke = sessions.slice(0, sessions.length - maxSessions + 1);
      await this.prisma.refreshToken.updateMany({
        where: { id: { in: toRevoke.map((s) => s.id) } },
        data: { isRevoked: true },
      });
    }
  }

  private sanitizeUser(user: User): SafeUser {
    const { password, emailVerifyToken, passwordResetToken, ...safe } = user;
    return safe as SafeUser;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

interface DeviceInfo {
  deviceId?: string;
  userAgent?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: SafeUser;
}

export type SafeUser = Omit<User, 'password' | 'emailVerifyToken' | 'passwordResetToken' | 'passwordResetExpires'>;
