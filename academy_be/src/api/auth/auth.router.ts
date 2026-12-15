import { Router } from 'express';
import { validate } from '../../utils/validation.middleware';
import { RegisterDTO, LoginDTO } from './auth.dto';
import { register, login } from './auth.controller';

const router = Router();
router.post('/register', validate(RegisterDTO), register);
router.post('/login', validate(LoginDTO), login);

export default router;
