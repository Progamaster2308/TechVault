import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../models/store.js';
import {
  generateTokens,
  verifyRefreshToken,
  requireAuth,
  AuthenticatedRequest,
  JWT_SECRET,
  ACCESS_TOKEN_LIFETIME_SECONDS
} from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

export const authRouter = Router();

// POST /auth/token/ or /api/v1/auth/token/ or /api/token/ (TokenObtainPairView)
// Supports email login (per instructions) as well as username
authRouter.post(
  ['/token', '/token/', '/auth/token', '/auth/token/', '/auth/login', '/auth/login/'],
  async (req: Request, res: Response): Promise<void> => {
    const { email, username, password } = req.body || {};
    const identifier = (email || username || '').trim();

    if (!identifier || !password) {
      res.status(400).json({
        email: !identifier ? ['This field may not be blank.'] : undefined,
        password: !password ? ['This field may not be blank.'] : undefined
      });
      return;
    }

    const user = store.findUserByLogin(identifier);

    let isValid = false;
    if (user) {
      try {
        isValid = await bcrypt.compare(password, user.passwordHash);
      } catch {
        isValid = false;
      }
    }

    if (!user || !isValid) {
      res.status(401).json({
        detail: 'No active account found with the given credentials'
      });
      return;
    }

    const tokens = generateTokens(user);
    res.json(tokens);
  }
);

// POST /auth/token/refresh/ or /api/v1/auth/token/refresh/ (TokenRefreshView)
authRouter.post(
  ['/token/refresh', '/token/refresh/', '/auth/token/refresh', '/auth/token/refresh/'],
  (req: Request, res: Response): void => {
    const { refresh } = req.body || {};

    if (!refresh) {
      res.status(400).json({
        refresh: ['This field is required.']
      });
      return;
    }

    const payload = verifyRefreshToken(refresh);
    if (!payload) {
      res.status(401).json({
        detail: 'Token is invalid or expired',
        code: 'token_not_valid'
      });
      return;
    }

    const user = store.findUserById(payload.user_id);
    if (!user || !user.is_active) {
      res.status(401).json({
        detail: 'User not found or inactive',
        code: 'token_not_valid'
      });
      return;
    }

    // Issue new access token using ACCESS_TOKEN_LIFETIME_SECONDS
    const now = Math.floor(Date.now() / 1000);
    const jti = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const access = jwt.sign(
      {
        token_type: 'access',
        exp: now + ACCESS_TOKEN_LIFETIME_SECONDS,
        jti,
        user_id: user.id,
        username: user.username,
        email: user.email,
        is_staff: user.is_staff
      },
      JWT_SECRET
    );

    res.json({ access });
  }
);

// GET /auth/me/ or /api/v1/auth/me/ (UserView - Endpoint de datos personales)
// CRITICAL SECURITY FIX: Password hash is NEVER returned!
authRouter.get(
  ['/auth/me', '/auth/me/', '/me', '/me/'],
  requireAuth,
  (req: AuthenticatedRequest, res: Response): void => {
    if (!req.userModel) {
      res.status(401).json({ detail: 'User not authenticated' });
      return;
    }

    const safeUser = store.serializeUser(req.userModel);
    res.json(safeUser);
  }
);
