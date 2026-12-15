// =====================================================================
// ROTTE DI AUTENTICAZIONE (PUBBLICHE: nessun token richiesto)
// Montate su /api/utenti -> /api/utenti/register e /api/utenti/login
// Prima di arrivare al controller, validate() controlla il body col DTO.
// =====================================================================
import { Router } from 'express';
import { validate } from '../../utils/validation.middleware';
import { RegisterDTO, LoginDTO } from './auth.dto';
import { register, login } from './auth.controller';

const router = Router();
router.post('/register', validate(RegisterDTO), register);
router.post('/login', validate(LoginDTO), login);

export default router;
