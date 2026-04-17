import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { hkdfSync, randomUUID } from 'crypto';
import { EncryptJWT, errors as joseErrors, jwtDecrypt } from 'jose';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly encryptionKey: Uint8Array;

  constructor(configService: ConfigService) {
    const secret = configService.getOrThrow<string>('JWT_SECRET');
    this.encryptionKey = new Uint8Array(
      hkdfSync(
        'sha256',
        Buffer.from(secret),
        Buffer.alloc(0),
        Buffer.from('crm-jwe-encryption-v1'),
        32,
      ),
    );
  }

  /**
   * Crea un token JWE cifrado.
   * Genera un `jti` único por token — necesario para poder revocarlo en logout.
   */
  async sign(
    payload: Omit<JwtPayload, 'jti' | 'exp'>,
    expiresInSeconds: number,
  ): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const jti = randomUUID();

    return new EncryptJWT({ ...payload })
      .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
      .setJti(jti)
      .setIssuedAt(now)
      .setExpirationTime(now + expiresInSeconds)
      .encrypt(this.encryptionKey);
  }

  /**
   * Descifra y valida un token JWE.
   * Devuelve el payload completo incluyendo `jti` y `exp` (requeridos para logout).
   */
  async verify(token: string): Promise<JwtPayload> {
    try {
      const { payload } = await jwtDecrypt(token, this.encryptionKey);

      return {
        sub: payload.sub as string,
        email: payload['email'] as string,
        companyUuid: payload['companyUuid'] as string,
        isMaster: payload['isMaster'] as boolean,
        jti: payload.jti as string,
        exp: payload.exp as number,
      };
    } catch (error) {
      if (error instanceof joseErrors.JWTExpired) {
        throw new UnauthorizedException('El token ha expirado. Inicia sesión nuevamente.');
      }
      this.logger.warn(`Token inválido: ${(error as Error).message}`);
      throw new UnauthorizedException('Token inválido.');
    }
  }
}
