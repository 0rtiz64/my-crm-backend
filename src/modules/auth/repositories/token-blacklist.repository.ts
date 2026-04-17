import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { TokenBlacklist } from '../entities/token-blacklist.entity';

@Injectable()
export class TokenBlacklistRepository {
  constructor(
    @InjectRepository(TokenBlacklist)
    private readonly repo: Repository<TokenBlacklist>,
  ) {}

  /** Revoca un token guardando su jti hasta que expire naturalmente. */
  async revoke(jti: string, expiresAt: Date): Promise<void> {
    await this.repo.save(this.repo.create({ jti, expiresAt }));
  }

  /**
   * Verifica si un jti está revocado Y su registro aún no caducó.
   * Entradas con expiresAt pasado se ignoran — son inofensivas
   * aunque no se hayan limpiado físicamente.
   */
  async isRevoked(jti: string): Promise<boolean> {
    const now = new Date();
    const count = await this.repo
      .createQueryBuilder('tb')
      .where('tb.jti = :jti', { jti })
      .andWhere('tb.expiresAt > :now', { now })
      .getCount();
    return count > 0;
  }

  /**
   * Elimina entradas cuya expiración ya pasó.
   * Llamar periódicamente para mantener la tabla pequeña.
   */
  async purgeExpired(): Promise<number> {
    const result = await this.repo.delete({ expiresAt: LessThan(new Date()) });
    return result.affected ?? 0;
  }
}
