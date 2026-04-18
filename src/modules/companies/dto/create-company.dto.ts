import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsISO31661Alpha2,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({
    example: 'Acme Corporación',
    description: 'Nombre legal o comercial de la empresa.',
    minLength: 2,
    maxLength: 150,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name: string;

  @ApiProperty({
    example: 'contacto@acme.com',
    description:
      'Correo electrónico del administrador master. Se usará como credencial de acceso al CRM.',
  })
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({
    example: 'MiContrasena123!',
    description: 'Contraseña del usuario master (mínimo 8 caracteres). Se almacena encriptada.',
    minLength: 8,
    maxLength: 128,
    format: 'password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @ApiPropertyOptional({
    example: '+52 55 1234 5678',
    description: 'Teléfono de contacto.',
    maxLength: 30,
  })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({
    example: '104',
    description: 'Extensión telefónica.',
    maxLength: 10,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  phoneExt?: string;

  @ApiPropertyOptional({
    example: 'https://www.acme.com',
    description: 'Sitio web de la empresa.',
  })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  website?: string;

  @ApiPropertyOptional({
    example: 'Tecnología',
    description: 'Sector o industria de la empresa.',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  industry?: string;

  @ApiPropertyOptional({
    example: 'MX',
    description: 'Código de país en formato ISO 3166-1 alpha-2.',
  })
  @IsOptional()
  @IsISO31661Alpha2()
  country?: string;

  @ApiPropertyOptional({
    example: 'Ciudad de México',
    description: 'Ciudad de la sede principal.',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({
    example: 'Av. Insurgentes Sur 1602, Col. Crédito Constructor',
    description: 'Dirección física de la empresa.',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;
}
