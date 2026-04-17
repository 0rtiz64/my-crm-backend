/**
 * Contexto del usuario autenticado disponible en request.user.
 * Definido como clase para que TypeScript emita metadata correcta
 * con emitDecoratorMetadata + isolatedModules.
 */
export class AuthenticatedUser {
  userId: string;
  email: string;
  companyId: string;
  isMaster: boolean;
  /** JWT ID del token activo — requerido para poder revocarlo en logout */
  jti: string;
  /** Unix timestamp de expiración del token */
  exp: number;
}
