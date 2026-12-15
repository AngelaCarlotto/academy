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
