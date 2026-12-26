import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { TokenPair } from './jwt_generated.js';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';

function baseOptions(path: string): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path,
  };
}

// La cookie vence cuando vence el token que lleva
function expiresAt(token: string): Date {
  const { exp } = jwt.decode(token) as jwt.JwtPayload;
  return new Date(Number(exp) * 1000);
}

export function setAuthCookies(res: Response, { accessToken, refreshToken }: TokenPair): void {
  res.cookie(ACCESS_COOKIE, accessToken, { ...baseOptions('/'), expires: expiresAt(accessToken) });
  res.cookie(REFRESH_COOKIE, refreshToken, { ...baseOptions('/auth'), expires: expiresAt(refreshToken) });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, baseOptions('/'));
  res.clearCookie(REFRESH_COOKIE, baseOptions('/auth'));
}
