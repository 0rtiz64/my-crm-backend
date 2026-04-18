import { Injectable, Logger } from '@nestjs/common';
import {
  AuditLogRepository,
  CreateAuditLogInput,
} from './repositories/audit-log.repository';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly auditLogRepository: AuditLogRepository) {}

  /**
   * Registra una entrada en la bitácora.
   * Fire-and-forget: no bloquea el flujo del request.
   * Errores de escritura se loguean internamente sin propagarse al cliente.
   */
  log(data: CreateAuditLogInput): void {
    this.auditLogRepository
      .create(data)
      .catch((err: Error) =>
        this.logger.error(`Error escribiendo audit log [${data.action}]`, err?.message),
      );
  }
}
