import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({
    example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    description: 'Identificador único público del usuario (UUID v4).',
  })
  id: string;

  @ApiProperty({ example: 'contacto@acme.com' })
  email: string;

  @ApiPropertyOptional({ example: 'Juan', description: 'Nombre del usuario.' })
  firstName: string | null;

  @ApiPropertyOptional({ example: 'García', description: 'Apellido del usuario.' })
  lastName: string | null;

  @ApiProperty({
    example: true,
    description: 'Indica si este usuario es el administrador master de la empresa.',
  })
  isMaster: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-04-16T10:00:00.000Z' })
  createdAt: Date;
}
