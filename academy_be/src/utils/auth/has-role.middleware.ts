// =====================================================================
// MIDDLEWARE hasRole
// Va messo DOPO isAuthenticated. Riceve i ruoli ammessi, es.
// hasRole('academy_manager'), e blocca con 403 chi ha un altro ruolo.
// =====================================================================
import { NextFunction, Request, Response } from 'express';
import { Role } from '../../api/user/user.entity';
import { ForbiddenError } from '../../errors/http-errors';

export const hasRole = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError());
    }
    next();
  };
};
