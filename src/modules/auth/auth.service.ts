import {
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare } from 'bcrypt';
import { AuditService } from '../audit/audit.service';
import { UserRepository } from '../users/users.repository';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { TokenBlacklistRepository } from './repositories/token-blacklist.repository';
import { TokenService } from './services/token.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  async login(dto: LoginDto, ip?: string, userAgent?: string): Promise<AuthResponseDto> {
    const user = await this.userRepository.findWithCompanyByEmail(dto.email);

    // Mensaje genérico: no revelar si el email existe (user enumeration)
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const passwordValid = await compare(dto.password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'Tu cuenta está desactivada. Contacta al administrador.',
      );
    }

    if (!user.company.isActive) {
      throw new ForbiddenException(
        'La cuenta de la empresa está suspendida. Contacta a soporte.',
      );
    }

    const expiresIn = this.getExpiresInSeconds();
    const payload: Omit<JwtPayload, 'jti' | 'exp'> = {
      sub: user.uuid,
      email: user.email,
      companyUuid: user.company.uuid,
      isMaster: user.isMaster,
    };

    const accessToken = await this.tokenService.sign(payload, expiresIn);
    this.logger.log(`Login — usuario: ${user.uuid} empresa: ${user.company.uuid}`);

    this.auditService.log({
      userId: user.uuid,
      companyId: user.company.uuid,
      action: 'auth.login',
      method: 'POST',
      path: '/auth/login',
      statusCode: 200,
      ip: ip ?? null,
      userAgent: userAgent ?? null,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: {
        id: user.uuid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isMaster: user.isMaster,
      },
      company: {
        id: user.company.uuid,
        name: user.company.name,
        slug: user.company.slug,
      },
    };
  }

  async logout(session: AuthenticatedUser): Promise<void> {
    const expiresAt = new Date(session.exp * 1000);
    await this.tokenBlacklistRepository.revoke(session.jti, expiresAt);
    this.logger.log(`Logout — usuario: ${session.userId} jti: ${session.jti}`);
  }

  // ─── Helper privado ──────────────────────────────────────────────────────────

  private getExpiresInSeconds(): number {
    const raw = this.configService.get<string>('JWT_EXPIRES_IN', '1d');
    const match = /^(\d+)([smhd])$/.exec(raw);
    if (!match) return 86400;
    const value = parseInt(match[1], 10);
    const units: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * units[match[2]];
  }
}
