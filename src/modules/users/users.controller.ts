import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuditAction } from '../audit/decorators/audit-action.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @AuditAction('users.get_profile')
  @ApiOperation({
    summary: 'Obtener perfil del usuario autenticado',
    description: 'Devuelve el perfil completo del usuario autenticado desde la base de datos.',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token inválido o expirado.' })
  getMe(@CurrentUser() user: AuthenticatedUser): Promise<UserResponseDto> {
    return this.usersService.getMe(user);
  }

  @Patch('me')
  @HttpCode(HttpStatus.OK)
  @AuditAction('users.update_profile')
  @ApiOperation({
    summary: 'Actualizar perfil del usuario autenticado',
    description:
      'Actualiza `firstName`, `lastName` y/o `email` del usuario autenticado.\n\n' +
      '**Cambio de contraseña:** enviar `currentPassword` (contraseña vigente) junto con ' +
      '`newPassword`. Si `currentPassword` es incorrecta se retorna `401` de inmediato — ' +
      'ningún otro campo se modifica.',
  })
  @ApiOkResponse({ type: UserResponseDto, description: 'Perfil actualizado correctamente.' })
  @ApiUnauthorizedResponse({ description: 'Token inválido o contraseña actual incorrecta.' })
  @ApiConflictResponse({ description: 'El nuevo correo electrónico ya está en uso.' })
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateMe(user, dto);
  }
}
