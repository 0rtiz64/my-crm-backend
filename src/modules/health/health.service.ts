import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async checkDatabase(): Promise<HealthResponseDto> {
    const start = Date.now();

    try {
      await this.dataSource.query('SELECT 1');

      const latencyMs = Date.now() - start;
      this.logger.log(`DB health check OK — ${latencyMs}ms`);

      return {
        status: 'ok',
        message: 'Conexión a MySQL exitosa',
        timestamp: new Date().toISOString(),
        latencyMs,
      };
    } catch (error) {
      const latencyMs = Date.now() - start;
      const message = `Error de conexión: ${(error as Error).message}`;
      this.logger.error(message);

      return {
        status: 'error',
        message,
        timestamp: new Date().toISOString(),
        latencyMs,
      };
    }
  }
}
