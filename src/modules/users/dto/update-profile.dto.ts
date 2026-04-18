import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'Juan',
    description: 'Nombre del usuario.',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({
    example: 'García',
    description: 'Apellido del usuario.',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({
    example: 'nuevo@email.com',
    description: 'Nuevo correo electrónico.',
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @ApiPropertyOptional({
    description:
      'Contraseña actual del usuario. **Obligatoria** si se envía `newPassword`.',
    minLength: 1,
  })
  @ValidateIf((o: UpdateProfileDto) => !!o.newPassword)
  @IsString()
  @MinLength(1)
  currentPassword?: string;

  @ApiPropertyOptional({
    description: 'Nueva contraseña. Mínimo 8 caracteres.',
    minLength: 8,
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  newPassword?: string;
}
