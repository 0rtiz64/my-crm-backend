import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogRepository } from './repositories/audit-log.repository';

/**
 * Módulo global de auditoría.
 * Al ser @Global(), AuditService está disponible en toda la aplicación
 * sin necesidad de importar este módulo explícitamente en cada módulo.
 * El AuditInterceptor se registra como APP_INTERCEPTOR para que funcione
 * con inyección de dependencias correctamente.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [
    AuditLogRepository,
    AuditService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
  exports: [AuditService],
})
export class AuditModule {}
