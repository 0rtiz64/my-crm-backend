import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AUDIT_ACTION_KEY } from './decorators/audit-action.decorator';
import { SKIP_AUDIT_KEY } from './decorators/skip-audit.decorator';
import { AuditService } from './audit.service';

interface RequestUser {
  userId?: string;
  companyId?: string;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly auditService: AuditService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_AUDIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skip) return next.handle();

    const req = context.switchToHttp().getRequest<Request & { user?: RequestUser }>();
    const res = context.switchToHttp().getResponse<Response>();

    const action =
      this.reflector.getAllAndOverride<string>(AUDIT_ACTION_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? `${req.method} ${req.path}`;

    return next.handle().pipe(
      tap(() => {
        this.auditService.log({
          userId: req.user?.userId ?? null,
          companyId: req.user?.companyId ?? null,
          action,
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          ip: req.ip ?? null,
          userAgent: (req.headers['user-agent'] as string) ?? null,
        });
      }),
    );
  }
}
