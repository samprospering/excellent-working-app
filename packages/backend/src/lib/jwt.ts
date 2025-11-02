import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../env.js';

export type AccessTokenClaims = {
  sub: string; // user id
  clientId?: string;
  role?: string;
} & JwtPayload;

export function signAccessToken(
  userId: string,
  opts: { clientId?: string; role?: string } = {},
): string {
  const { clientId, role } = opts;
  return jwt.sign({ sub: userId, clientId, role }, env.JWT_SECRET, {
    expiresIn: `${env.JWT_ACCESS_EXPIRES_MIN}m`,
  });
}

export function signRefreshToken(userId: string, opts: { clientId?: string } = {}): string {
  const { clientId } = opts;
  return jwt.sign({ sub: userId, clientId }, env.JWT_SECRET, {
    expiresIn: `${env.JWT_REFRESH_EXPIRES_DAYS}d`,
  });
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenClaims;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}

export function parseBearerToken(authorizationHeader?: string | null): string | null {
  if (!authorizationHeader) return null;
  const [scheme, token] = authorizationHeader.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}
