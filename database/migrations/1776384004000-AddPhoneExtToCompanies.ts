import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddPhoneExtToCompanies1776384004000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'companies',
      new TableColumn({
        name: 'phone_ext',
        type: 'varchar',
        length: '10',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('companies', 'phone_ext');
  }
}
