import { SetMetadata } from '@nestjs/common';

export const SKIP_AUDIT_KEY = 'audit:skip';

/**
 * Evita que el AuditInterceptor registre esta ruta automáticamente.
 * Usar en rutas públicas (login, registro) que manejan su propio log explícito
 * para capturar el UUID del usuario resultado de la operación.
 */
export const SkipAudit = () => SetMetadata(SKIP_AUDIT_KEY, true);
