import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthResponseDto } from './dto/health-response.dto';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('db')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verificar conexión a MySQL',
    description:
      'Ejecuta una query `SELECT 1` contra la base de datos MySQL y devuelve el estado de la conexión junto con la latencia medida.',
  })
  @ApiResponse({
    status: 200,
    description: 'La verificación se ejecutó (puede ser ok o error según el estado de la BD).',
    type: HealthResponseDto,
  })
  checkDatabase(): Promise<HealthResponseDto> {
    return this.healthService.checkDatabase();
  }
}
