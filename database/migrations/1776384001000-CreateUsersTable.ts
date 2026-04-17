import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateUsersTable1776384001000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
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
            name: 'company_id',
            type: 'bigint',
            unsigned: true,
            isNullable: false,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '254',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'first_name',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'last_name',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'is_master',
            type: 'tinyint',
            width: 1,
            default: 0,
            isNullable: false,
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
      true,
    );

    // Índices simples
    await queryRunner.createIndex(
      'users',
      new TableIndex({ name: 'IDX_users_is_master', columnNames: ['is_master'] }),
    );
    await queryRunner.createIndex(
      'users',
      new TableIndex({ name: 'IDX_users_is_active', columnNames: ['is_active'] }),
    );
    await queryRunner.createIndex(
      'users',
      new TableIndex({ name: 'IDX_users_deleted_at', columnNames: ['deleted_at'] }),
    );

    // Índice compuesto: listar usuarios activos de una empresa
    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_users_company_active_deleted',
        columnNames: ['company_id', 'is_active', 'deleted_at'],
      }),
    );

    // FK → companies.id (CASCADE: si se borra la empresa, se borran sus usuarios)
    await queryRunner.createForeignKey(
      'users',
      new TableForeignKey({
        name: 'FK_users_company_id',
        columnNames: ['company_id'],
        referencedTableName: 'companies',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'NO ACTION',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('users', 'FK_users_company_id');
    await queryRunner.dropTable('users', true);
  }
}
