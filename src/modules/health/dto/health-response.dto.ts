import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({
    example: 'ok',
    description: 'Estado del servicio: "ok" si funciona correctamente, "error" si hay un fallo.',
    enum: ['ok', 'error'],
  })
  status: 'ok' | 'error';

  @ApiProperty({
    example: 'Conexión a MySQL exitosa',
    description: 'Mensaje descriptivo del resultado de la verificación.',
  })
  message: string;

  @ApiProperty({
    example: '2026-04-16T10:00:00.000Z',
    description: 'Timestamp UTC del momento en que se realizó la verificación.',
  })
  timestamp: string;

  @ApiProperty({
    example: 12,
    description: 'Latencia de la query de verificación en milisegundos.',
  })
  latencyMs: number;
}
