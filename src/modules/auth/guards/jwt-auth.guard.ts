import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { UserRepository } from '../../users/users.repository';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';
import { TokenBlacklistRepository } from '../repositories/token-blacklist.repository';
import { TokenService } from '../services/token.service';

/**
 * Guard de autenticación JWT.
 *
 * Por cada request protegido, en orden de menor a mayor costo:
 *  1. Extrae el Bearer token del header Authorization
 *  2. Descifra el JWE y valida firma + expiración (CPU, sin BD)
 *  3. Verifica que el jti no esté revocado — blacklist (query por índice único)
 *  4. Verifica que usuario y empresa sigan activos (COUNT con JOIN)
 *  5. Inyecta AuthenticatedUser en request.user
 *
 * Uso: @UseGuards(JwtAuthGuard)
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user: AuthenticatedUser }>();

    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Token de acceso no proporcionado.');
    }

    // Paso 1: descifrar y validar estructura + expiración
    const payload = await this.tokenService.verify(token);

    // Paso 2: verificar que no fue revocado (logout previo)
    const revoked = await this.tokenBlacklistRepository.isRevoked(payload.jti);
    if (revoked) {
      throw new UnauthorizedException('La sesión fue cerrada. Inicia sesión nuevamente.');
    }

    // Paso 3: verificar que usuario y empresa siguen activos
    const isValid = await this.userRepository.isActiveWithActiveCompany(
      payload.sub,
      payload.companyUuid,
    );
    if (!isValid) {
      throw new UnauthorizedException(
        'Sesión inválida. El usuario o la empresa están inactivos.',
      );
    }

    request.user = {
      userId: payload.sub,
      email: payload.email,
      companyId: payload.companyUuid,
      isMaster: payload.isMaster,
      jti: payload.jti,
      exp: payload.exp,
    };

    return true;
  }

  private extractBearerToken(request: Request): string | undefined {
    const auth = request.headers.authorization;
    if (!auth) return undefined;
    const [type, token] = auth.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
