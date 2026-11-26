import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { store, User } from '../models/store.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'django-insecure-sm(ya!jq16f+9rt*c9_0c&05c61k$c0_u6bgqmo@l-gwp+u-&v';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'django-refresh-secret-tienda-online';

// Configuration: ACCESS_TOKEN_LIFETIME (e.g. 15 minutes = 900 seconds)
export const ACCESS_TOKEN_LIFETIME_SECONDS = parseInt(process.env.ACCESS_TOKEN_LIFETIME_SECONDS || '900', 10); // 15 mins
export const REFRESH_TOKEN_LIFETIME_SECONDS = parseInt(process.env.REFRESH_TOKEN_LIFETIME_SECONDS || '604800', 10); // 7 days

export interface AuthPayload {
  token_type: 'access' | 'refresh';
  exp: number;
  jti: string;
  user_id: number;
  username: string;
  email: string;
  is_staff: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
  userModel?: User;
}

export function generateTokens(user: User) {
  const now = Math.floor(Date.now() / 1000);
  const jti = Math.random().toString(36).substring(2) + Date.now().toString(36);

  // Access Token expires according to ACCESS_TOKEN_LIFETIME
  const accessPayload: AuthPayload = {
    token_type: 'access',
    exp: now + ACCESS_TOKEN_LIFETIME_SECONDS,
    jti,
    user_id: user.id,
    username: user.username,
    email: user.email,
    is_staff: user.is_staff
  };

  // Refresh Token expires in 7 days
  const refreshPayload: AuthPayload = {
    token_type: 'refresh',
    exp: now + REFRESH_TOKEN_LIFETIME_SECONDS,
    jti: jti + '-ref',
    user_id: user.id,
    username: user.username,
    email: user.email,
    is_staff: user.is_staff
  };

  const access = jwt.sign(accessPayload, JWT_SECRET);
  const refresh = jwt.sign(refreshPayload, JWT_REFRESH_SECRET);

  return { access, refresh };
}

export function verifyRefreshToken(refreshToken: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as AuthPayload;
    if (decoded.token_type !== 'refresh') return null;
    return decoded;
  } catch {
    return null;
  }
}

// DRF IsAuthenticated
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({
      detail: 'Authentication credentials were not provided.'
    });
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || (parts[0] !== 'Bearer' && parts[0] !== 'JWT')) {
    res.status(401).json({
      detail: 'Authorization header must contain Bearer or JWT token.'
    });
    return;
  }

  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;
    if (decoded.token_type !== 'access') {
      res.status(401).json({
        detail: 'Given token not valid for any token type',
        code: 'token_not_valid',
        messages: [{ token_class: 'AccessToken', token_type: 'access', message: 'Token is not an access token' }]
      });
      return;
    }
    const userModel = store.findUserById(decoded.user_id);
    if (!userModel || !userModel.is_active) {
      res.status(401).json({ detail: 'User not found or inactive.' });
      return;
    }

    req.user = decoded;
    req.userModel = userModel;
    next();
  } catch {
    res.status(401).json({
      detail: 'Given token not valid for any token type',
      code: 'token_not_valid',
      messages: [{ token_class: 'AccessToken', token_type: 'access', message: 'Token is invalid or expired' }]
    });
  }
}

// DRF IsAdminUser
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (!req.userModel?.is_staff) {
      res.status(403).json({
        detail: 'You do not have permission to perform this action.'
      });
      return;
    }
    next();
  });
}
