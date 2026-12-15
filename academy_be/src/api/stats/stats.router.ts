// =====================================================================
// ROTTE DELLE STATISTICHE (montate su /api/statistiche)
// Sequenza: token -> ruolo referente -> validazione della query -> controller
// =====================================================================
import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { hasRole } from '../../utils/auth/has-role.middleware';
import { validate } from '../../utils/validation.middleware';
import { StatsQueryDTO } from './stats.dto';
import { academy } from './stats.controller';

// le statistiche sono visibili solo ai referenti Academy
const router = Router();
router.get('/academy', isAuthenticated, hasRole('academy_manager'), validate(StatsQueryDTO, 'query'), academy);

export default router;
