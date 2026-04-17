import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { RegisterCompanyResponseDto } from './dto/register-company-response.dto';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar nueva empresa',
    description:
      'Crea una cuenta de empresa en el CRM y su usuario master en una sola operación atómica. ' +
      'Si cualquier paso falla, ningún registro queda guardado.\n\n' +
      '**Campos obligatorios:** `name`, `email`, `password`\n\n' +
      'El `slug` se genera automáticamente desde el nombre. ' +
      'La contraseña se almacena encriptada con bcrypt y nunca se devuelve en la respuesta.',
  })
  @ApiCreatedResponse({
    description: 'Empresa y usuario master creados exitosamente.',
    type: RegisterCompanyResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Payload inválido — campos faltantes o con formato incorrecto.',
  })
  @ApiConflictResponse({
    description: 'Ya existe una cuenta registrada con ese correo electrónico.',
  })
  create(@Body() dto: CreateCompanyDto): Promise<RegisterCompanyResponseDto> {
    return this.companiesService.create(dto);
  }
}
