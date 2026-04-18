import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

/**
 * Guard de autorización — solo usuarios master de la empresa pueden pasar.
 * Debe usarse DESPUÉS de JwtAuthGuard (que inyecta request.user).
 *
 * @example
 * @UseGuards(JwtAuthGuard, IsMasterGuard)
 */
@Injectable()
export class IsMasterGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const user = context
      .switchToHttp()
      .getRequest<{ user: AuthenticatedUser }>().user;

    if (!user?.isMaster) {
      throw new ForbiddenException(
        'Solo el usuario master de la empresa puede realizar esta acción.',
      );
    }

    return true;
  }
}
