/** Payload de negocio que va dentro del token JWE. */
export interface JwtPayload {
  /** UUID del usuario */
  sub: string;
  email: string;
  /** UUID de la empresa */
  companyUuid: string;
  isMaster: boolean;
  /** JWT ID único por token — usado para revocación en logout */
  jti: string;
  /** Unix timestamp de expiración — necesario para calcular el TTL en blacklist */
  exp: number;
}
