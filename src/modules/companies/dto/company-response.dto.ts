import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CompanyResponseDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Identificador único público de la empresa (UUID v4).',
  })
  id: string;

  @ApiProperty({ example: 'Acme Corporación' })
  name: string;

  @ApiProperty({
    example: 'acme-corporacion',
    description: 'Slug único generado automáticamente desde el nombre.',
  })
  slug: string;

  @ApiPropertyOptional({ example: 'contacto@acme.com' })
  email: string | null;

  @ApiPropertyOptional({ example: '+52 55 1234 5678' })
  phone: string | null;

  @ApiPropertyOptional({ example: '104', description: 'Extensión telefónica.' })
  phoneExt: string | null;

  @ApiPropertyOptional({ example: 'https://www.acme.com' })
  website: string | null;

  @ApiPropertyOptional({ example: 'Tecnología' })
  industry: string | null;

  @ApiPropertyOptional({ example: 'MX', description: 'ISO 3166-1 alpha-2.' })
  country: string | null;

  @ApiPropertyOptional({ example: 'Ciudad de México' })
  city: string | null;

  @ApiPropertyOptional({ example: 'Av. Insurgentes Sur 1602' })
  address: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-04-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-04-16T10:00:00.000Z' })
  updatedAt: Date;
}
