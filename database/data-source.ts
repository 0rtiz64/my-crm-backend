import 'dotenv/config';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { SnakeCaseNamingStrategy } from '../src/config/snake-case-naming.strategy';

/**
 * DataSource standalone para el CLI de TypeORM.
 * No depende del contexto de NestJS — carga el .env directamente.
 *
 * Uso:
 *   npm run migration:generate -- database/migrations/NombreMigracion
 *   npm run migration:run
 *   npm run migration:revert
 */
export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [join(__dirname, '..', 'src', 'modules', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  namingStrategy: new SnakeCaseNamingStrategy(),
  synchronize: false,
});
