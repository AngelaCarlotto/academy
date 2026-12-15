// =====================================================================
// CONTROLLER DEGLI UTENTI
// =====================================================================
import { NextFunction, Request, Response } from 'express';
import userService from './user.service';
import { UserIdentity } from '../../utils/auth/local/user-identity.model';

/**
 * GET /api/utenti/me
 * Restituisce l'utente loggato. req.user è stato riempito dalla strategia JWT
 * (isAuthenticated) leggendo l'id dal token.
 */
export const me = async (req: Request, res: Response, next: NextFunction) => {
  res.json(req.user!);
};

// elenco dipendenti (solo referente), con l'email di accesso
export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userService.list('employee');
    const identities = await UserIdentity.find({ user: { $in: users.map(u => u._id) } });
    const emails = new Map(identities.map(i => [String((i as any).user), i.credentials.username]));
    res.json(users.map(u => ({ ...u.toJSON(), email: emails.get(String(u._id)) ?? '' })));
  } catch (err) { next(err); }
};
