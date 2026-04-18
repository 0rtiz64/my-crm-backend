import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Representa una cuenta de empresa dentro del CRM.
 * Cada empresa es el tenant raíz — de ella dependen usuarios, contactos, etc.
 *
 * Índices diseñados para queries a escala:
 *  - uuid:      ID externo (REST, webhooks) — único, lookup O(log n)
 *  - slug:      identificador legible en URLs — único
 *  - email:     búsqueda/dedup por email — frecuente en onboarding
 *  - industry + country: filtros combinados en listados del CRM
 *  - isActive + deletedAt + createdAt: cubre el query canónico de listado
 */
@Entity('companies')
@Index('IDX_companies_active_deleted_created', ['isActive', 'deletedAt', 'createdAt'])
export class Company {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 36 })
  uuid: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 160 })
  slug: string;

  @Index()
  @Column({ type: 'varchar', length: 254, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  phoneExt: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  website: string | null;

  @Index()
  @Column({ type: 'varchar', length: 100, nullable: true })
  industry: string | null;

  @Index()
  @Column({ type: 'char', length: 2, nullable: true })
  country: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  address: string | null;

  @Index()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'datetime', precision: 3 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 3 })
  updatedAt: Date;

  @Index()
  @DeleteDateColumn({ type: 'datetime', precision: 3, nullable: true })
  deletedAt: Date | null;
}
