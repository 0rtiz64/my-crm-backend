import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class AuthUserDto {
  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901' })
  id: string;

  @ApiProperty({ example: 'contacto@acme.com' })
  email: string;

  @ApiPropertyOptional({ example: 'Juan' })
  firstName: string | null;

  @ApiPropertyOptional({ example: 'García' })
  lastName: string | null;

  @ApiProperty({ example: true })
  isMaster: boolean;
}

class AuthCompanyDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'Acme Corporación' })
  name: string;

  @ApiProperty({ example: 'acme-corporacion' })
  slug: string;
}

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Token JWT para autenticar las siguientes peticiones. Envíalo en el header Authorization: Bearer <token>.',
  })
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({
    example: 86400,
    description: 'Tiempo de expiración del token en segundos.',
  })
  expiresIn: number;

  @ApiProperty({ type: () => AuthUserDto })
  user: AuthUserDto;

  @ApiProperty({ type: () => AuthCompanyDto })
  company: AuthCompanyDto;
}
