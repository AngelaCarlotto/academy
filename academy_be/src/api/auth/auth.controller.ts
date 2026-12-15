import { NextFunction, Response } from 'express';
import passport from 'passport';
import * as jwt from 'jsonwebtoken';
import { TypedRequest } from '../../utils/typed-request.interface';
import { RegisterDTO, LoginDTO } from './auth.dto';
import userService from '../user/user.service';
import { JWT_SECRET } from '../../utils/auth/jwt/jwt-strategy';

export const register = async (req: TypedRequest<RegisterDTO>, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;
    // default: dipendente; il referente si crea inviando role: "academy_manager" (es. da Postman)
    const user = await userService.add(
      { firstName, lastName, role: role ?? 'employee' },
      { username: email, password }
    );
    res.status(201).json(user);
  } catch (err) { next(err); }
};

export const login = async (req: TypedRequest<LoginDTO>, res: Response, next: NextFunction) => {
  passport.authenticate('local', { session: false }, (err: any, user: any, info: any) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ name: 'LoginError', message: info?.message ?? 'credenziali non valide' });
    }
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7 days' });
    res.status(200).json({ user, token });
  })(req, res, next);
};
