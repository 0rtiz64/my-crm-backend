import { DefaultNamingStrategy, NamingStrategyInterface } from 'typeorm';

/**
 * Convierte automáticamente todos los nombres de propiedades camelCase
 * a columnas snake_case en MySQL.
 *
 * Sin esto TypeORM busca `deletedAt`, `isActive`, `firstName`, etc.
 * Con esto busca `deleted_at`, `is_active`, `first_name`, etc.
 *
 * Se aplica globalmente en TypeOrmModule y en el DataSource del CLI.
 */
export class SnakeCaseNamingStrategy
  extends DefaultNamingStrategy
  implements NamingStrategyInterface
{
  override columnName(
    propertyName: string,
    customName: string,
    embeddedPrefixes: string[],
  ): string {
    const prefix =
      embeddedPrefixes.length > 0
        ? embeddedPrefixes.map(toSnakeCase).join('_') + '_'
        : '';
    return prefix + (customName || toSnakeCase(propertyName));
  }

  override relationName(propertyName: string): string {
    return toSnakeCase(propertyName);
  }

  override joinColumnName(
    relationName: string,
    referencedColumnName: string,
  ): string {
    return toSnakeCase(`${relationName}_${referencedColumnName}`);
  }

  override joinTableName(
    firstTableName: string,
    secondTableName: string,
  ): string {
    return toSnakeCase(`${firstTableName}_${secondTableName}`);
  }

  override joinTableColumnName(
    tableName: string,
    propertyName: string,
    columnName?: string,
  ): string {
    return toSnakeCase(`${tableName}_${columnName || propertyName}`);
  }
}

function toSnakeCase(str: string): string {
  return str
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/^_/, '');
}
