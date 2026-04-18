import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Ip,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { AuditAction } from '../audit/decorators/audit-action.decorator';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { IsMasterGuard } from '../auth/guards/is-master.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { CompaniesService } from './companies.service';
import { CompanyResponseDto } from './dto/company-response.dto';
import { CreateCompanyDto } from './dto/create-company.dto';
import { RegisterCompanyResponseDto } from './dto/register-company-response.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @SkipAudit()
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
  create(
    @Body() dto: CreateCompanyDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ): Promise<RegisterCompanyResponseDto> {
    return this.companiesService.create(dto, ip, userAgent);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @AuditAction('companies.get_profile')
  @ApiOperation({
    summary: 'Obtener datos de la empresa en sesión',
    description: 'Devuelve el perfil completo de la empresa asociada al token activo.',
  })
  @ApiOkResponse({ type: CompanyResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token inválido o expirado.' })
  getMe(@CurrentUser() user: AuthenticatedUser): Promise<CompanyResponseDto> {
    return this.companiesService.getMe(user);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, IsMasterGuard)
  @ApiBearerAuth('access-token')
  @HttpCode(HttpStatus.OK)
  @AuditAction('companies.update_profile')
  @ApiOperation({
    summary: 'Actualizar datos de la empresa',
    description:
      'Actualiza los datos de la empresa del usuario autenticado.\n\n' +
      '**Requiere ser usuario master de la empresa.** ' +
      'Los usuarios regulares recibirán un `403 Forbidden`.\n\n' +
      'Todos los campos son opcionales — solo se actualizan los que se envíen.',
  })
  @ApiOkResponse({ type: CompanyResponseDto, description: 'Empresa actualizada correctamente.' })
  @ApiUnauthorizedResponse({ description: 'Token inválido o expirado.' })
  @ApiForbiddenResponse({ description: 'Solo el usuario master puede editar la empresa.' })
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCompanyDto,
  ): Promise<CompanyResponseDto> {
    return this.companiesService.updateMe(user, dto);
  }
}
