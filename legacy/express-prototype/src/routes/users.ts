import { Router, Response } from 'express';
import { store } from '../models/store.js';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth.js';

export const usersRouter = Router();

// ==========================================
// UserApiViewSet (permission_classes: [IsAdminUser])
// ==========================================

// GET /api/v1/users/ (List users)
usersRouter.get(['/', ''], requireAdmin, (_req: AuthenticatedRequest, res: Response): void => {
  const safeUsers = store.users.map(u => store.serializeUser(u));
  res.json(safeUsers);
});

// POST /api/v1/users/ (Create user with make_password override)
// Note: password is write-only, NOT returned in response
usersRouter.post(['/', ''], requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { username, email, password, first_name, last_name, telefono, matricula, is_active, is_staff } = req.body || {};

  if (!username || typeof username !== 'string' || !username.trim()) {
    res.status(400).json({ username: ['This field may not be blank.'] });
    return;
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    res.status(400).json({ email: ['This field may not be blank.'] });
    return;
  }

  if (!password || typeof password !== 'string' || !password.trim()) {
    res.status(400).json({ password: ['This field is required when creating a user.'] });
    return;
  }

  // Check unique username or email
  const existingUsername = store.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
  if (existingUsername) {
    res.status(400).json({ username: ['A user with that username already exists.'] });
    return;
  }

  const existingEmail = store.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existingEmail) {
    res.status(400).json({ email: ['A user with that email already exists.'] });
    return;
  }

  const newUser = store.createUser({
    username: username.trim(),
    email: email.trim(),
    password: password.trim(),
    first_name: first_name || '',
    last_name: last_name || '',
    telefono: telefono || '',
    matricula: matricula || '',
    is_active: is_active !== undefined ? Boolean(is_active) : true,
    is_staff: is_staff !== undefined ? Boolean(is_staff) : false
  });

  // Return serialized user WITHOUT password
  res.status(201).json(store.serializeUser(newUser));
});

// GET /api/v1/users/:id/ (Retrieve user)
usersRouter.get(['/:id', '/:id/'], requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const user = store.findUserById(id);
  if (!user) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.json(store.serializeUser(user));
});

// PUT & PATCH /api/v1/users/:id/ (Update / Partial Update)
// CRITICAL BUG FIX (Manual vulnerability corrected):
// If "password" is NOT provided in request.body, we do NOT change the password.
// We NEVER overwrite it with the requesting admin's password!
usersRouter.all(['/:id', '/:id/'], requireAdmin, (req: AuthenticatedRequest, res: Response, next): void => {
  if (req.method !== 'PUT' && req.method !== 'PATCH') {
    next();
    return;
  }

  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const targetUser = store.findUserById(id);
  if (!targetUser) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  const { username, email, password, first_name, last_name, telefono, matricula, is_active, is_staff } = req.body || {};

  // Check unique username if changing
  if (username !== undefined && username.trim().toLowerCase() !== targetUser.username.toLowerCase()) {
    const existing = store.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (existing) {
      res.status(400).json({ username: ['A user with that username already exists.'] });
      return;
    }
  }

  // Check unique email if changing
  if (email !== undefined && email.trim().toLowerCase() !== targetUser.email.toLowerCase()) {
    const existing = store.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      res.status(400).json({ email: ['A user with that email already exists.'] });
      return;
    }
  }

  const updatedUser = store.updateUser(id, {
    username,
    email,
    password: password && typeof password === 'string' && password.trim() ? password.trim() : undefined,
    first_name,
    last_name,
    telefono,
    matricula,
    is_active: is_active !== undefined ? Boolean(is_active) : undefined,
    is_staff: is_staff !== undefined ? Boolean(is_staff) : undefined
  });

  if (!updatedUser) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  // Security check: response never includes password
  res.json(store.serializeUser(updatedUser));
});

// DELETE /api/v1/users/:id/ (Destroy user)
usersRouter.delete(['/:id', '/:id/'], requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  // Prevent admin from deleting themselves
  if (req.user?.user_id === id) {
    res.status(400).json({ detail: 'You cannot delete your own account.' });
    return;
  }

  const deleted = store.deleteUser(id);
  if (!deleted) {
    res.status(404).json({ detail: 'Not found.' });
    return;
  }

  res.status(204).send();
});
