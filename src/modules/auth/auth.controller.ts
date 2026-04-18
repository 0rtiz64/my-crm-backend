import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
  Headers,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @SkipAudit() // Login registra la bitácora explícitamente para capturar el UUID del usuario
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Autentica con email y contraseña. Verifica que el usuario **y** la empresa estén activos. ' +
      'Devuelve un token **JWE** cifrado con AES-256-GCM — el payload es completamente opaco.',
  })
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas.' })
  @ApiForbiddenResponse({ description: 'Usuario o empresa desactivados.' })
  login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ): Promise<AuthResponseDto> {
    return this.authService.login(dto, ip, userAgent);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Cerrar sesión',
    description:
      'Revoca el token actual añadiendo su `jti` a la blacklist. ' +
      'El token quedará inválido de inmediato aunque no haya expirado. ' +
      'Requiere enviar el Bearer token en el header Authorization.',
  })
  @ApiNoContentResponse({ description: 'Sesión cerrada correctamente.' })
  @ApiUnauthorizedResponse({ description: 'Token inválido, expirado o ya revocado.' })
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    return this.authService.logout(user);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Sesión actual',
    description: 'Devuelve el contexto de la sesión autenticada extraído del token.',
  })
  @ApiOkResponse({
    schema: {
      example: {
        userId: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
        email: 'contacto@acme.com',
        companyId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        isMaster: true,
      },
    },
  })
  @ApiUnauthorizedResponse({ description: 'Token inválido o expirado.' })
  getMe(@CurrentUser() user: AuthenticatedUser): Omit<AuthenticatedUser, 'jti' | 'exp'> {
    const { jti: _jti, exp: _exp, ...publicContext } = user;
    return publicContext;
  }
}
