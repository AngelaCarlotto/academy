// =====================================================================
// CONTROLLER DI AUTENTICAZIONE
// Registrazione di un nuovo utente e login con generazione del token JWT.
// =====================================================================
import { NextFunction, Response } from 'express';
import passport from 'passport';
import * as jwt from 'jsonwebtoken';
import { TypedRequest } from '../../utils/typed-request.interface';
import { RegisterDTO, LoginDTO } from './auth.dto';
import userService from '../user/user.service';
import { JWT_SECRET } from '../../utils/auth/jwt/jwt-strategy';

/**
 * POST /api/utenti/register
 * Crea un nuovo utente con le sue credenziali.
 * - se "role" non è indicato l'utente è un dipendente (employee)
 * - la logica (email già usata, password criptata) è in userService.add()
 * Risposta: 201 con l'utente creato (senza password).
 */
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

/**
 * POST /api/utenti/login
 * Verifica email e password con la strategia Passport "local" (local-strategy.ts).
 * - credenziali sbagliate -> 401 { message: "credenziali non valide" }
 * - credenziali giuste    -> 200 { user, token }
 * Il token JWT contiene l'id dell'utente, è firmato con JWT_SECRET e dura 7 giorni.
 * Il client lo deve mandare nelle richieste successive: Authorization: Bearer <token>
 */
export const login = async (req: TypedRequest<LoginDTO>, res: Response, next: NextFunction) => {
  passport.authenticate('local', { session: false }, (err: any, user: any, info: any) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ name: 'LoginError', message: info?.message ?? 'credenziali non valide' });
    }
    // crea il token: payload { id }, firmato con la chiave segreta
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7 days' });
    res.status(200).json({ user, token });
  })(req, res, next);
};
