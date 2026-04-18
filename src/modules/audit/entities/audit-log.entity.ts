import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Bitácora de auditoría — registra cada acción del sistema.
 *
 * Índices para consultas frecuentes a escala:
 *  - user_id:    historial por usuario
 *  - company_id: historial por empresa (tenant)
 *  - created_at: rangos de fechas / purga de logs antiguos
 */
@Entity('audit_logs')
@Index('IDX_audit_logs_user_id', ['userId'])
@Index('IDX_audit_logs_company_id', ['companyId'])
@Index('IDX_audit_logs_created_at', ['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  /** UUID del usuario autenticado. Nulo en acciones públicas (ej. login). */
  @Column({ type: 'varchar', length: 36, nullable: true })
  userId: string | null;

  /** UUID de la empresa del usuario. Nulo en acciones públicas. */
  @Column({ type: 'varchar', length: 36, nullable: true })
  companyId: string | null;

  /** Etiqueta semántica de la acción (ej. "auth.login", "users.update_profile"). */
  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({ type: 'varchar', length: 10 })
  method: string;

  @Column({ type: 'varchar', length: 500 })
  path: string;

  @Column({ type: 'smallint', unsigned: true })
  statusCode: number;

  /** IP del cliente. varchar(45) soporta IPv6. */
  @Column({ type: 'varchar', length: 45, nullable: true })
  ip: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  userAgent: string | null;

  @CreateDateColumn({ type: 'datetime', precision: 3 })
  createdAt: Date;
}
