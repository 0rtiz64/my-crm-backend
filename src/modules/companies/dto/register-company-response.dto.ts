import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';
import { CompanyResponseDto } from './company-response.dto';

export class RegisterCompanyResponseDto {
  @ApiProperty({
    type: () => CompanyResponseDto,
    description: 'Datos de la empresa creada.',
  })
  company: CompanyResponseDto;

  @ApiProperty({
    type: () => UserResponseDto,
    description: 'Usuario master creado automáticamente con las credenciales proporcionadas.',
  })
  masterUser: UserResponseDto;
}
