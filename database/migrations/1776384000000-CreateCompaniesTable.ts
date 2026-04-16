import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateCompaniesTable1776384000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'companies',
        columns: [
          {
            name: 'id',
            type: 'bigint',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
            unsigned: true,
          },
          {
            name: 'uuid',
            type: 'varchar',
            length: '36',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '150',
            isNullable: false,
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '160',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '254',
            isNullable: true,
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '30',
            isNullable: true,
          },
          {
            name: 'website',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'industry',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'country',
            type: 'char',
            length: '2',
            isNullable: true,
          },
          {
            name: 'city',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'address',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'tinyint',
            width: 1,
            default: 1,
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3)',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3)',
            onUpdate: 'CURRENT_TIMESTAMP(3)',
            isNullable: false,
          },
          {
            name: 'deleted_at',
            type: 'datetime',
            precision: 3,
            isNullable: true,
          },
        ],
      }),
      true, // ifNotExists
    );

    // Índices simples
    await queryRunner.createIndex(
      'companies',
      new TableIndex({ name: 'IDX_companies_email', columnNames: ['email'] }),
    );
    await queryRunner.createIndex(
      'companies',
      new TableIndex({ name: 'IDX_companies_industry', columnNames: ['industry'] }),
    );
    await queryRunner.createIndex(
      'companies',
      new TableIndex({ name: 'IDX_companies_country', columnNames: ['country'] }),
    );
    await queryRunner.createIndex(
      'companies',
      new TableIndex({ name: 'IDX_companies_is_active', columnNames: ['is_active'] }),
    );
    await queryRunner.createIndex(
      'companies',
      new TableIndex({ name: 'IDX_companies_deleted_at', columnNames: ['deleted_at'] }),
    );

    // Índice compuesto: cubre el query canónico del listado CRM
    // WHERE is_active = 1 AND deleted_at IS NULL ORDER BY created_at DESC
    await queryRunner.createIndex(
      'companies',
      new TableIndex({
        name: 'IDX_companies_active_deleted_created',
        columnNames: ['is_active', 'deleted_at', 'created_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('companies', true);
  }
}
