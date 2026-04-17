import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Registro de tokens revocados (logout explícito).
 *
 * Solo se almacenan tokens que aún no han expirado — una vez que
 * `expiresAt` pasa, el registro es inerte y puede limpiarse.
 * El guard verifica `jti` + `expiresAt > NOW()` para que las entradas
 * caducadas no generen falsos positivos aunque no se hayan eliminado.
 */
@Entity('token_blacklist')
export class TokenBlacklist {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 36 })
  jti: string;

  @Index()
  @Column({ type: 'datetime', precision: 3 })
  expiresAt: Date;

  @CreateDateColumn({ type: 'datetime', precision: 3 })
  createdAt: Date;
}
