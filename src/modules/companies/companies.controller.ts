import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CompanyResponseDto } from './dto/company-response.dto';
import { CreateCompanyDto } from './dto/create-company.dto';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar nueva empresa',
    description:
      'Crea una cuenta de empresa en el CRM. El `slug` se genera automáticamente desde el nombre. ' +
      'El `id` retornado es un UUID v4 — úsalo para todas las operaciones posteriores.',
  })
  @ApiCreatedResponse({
    description: 'Empresa creada exitosamente.',
    type: CompanyResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Payload inválido — campos faltantes o con formato incorrecto.',
  })
  @ApiConflictResponse({
    description: 'Ya existe una empresa registrada con ese correo electrónico.',
  })
  create(@Body() dto: CreateCompanyDto): Promise<CompanyResponseDto> {
    return this.companiesService.create(dto);
  }
}
