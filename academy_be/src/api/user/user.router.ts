// =====================================================================
// ROTTE DEGLI UTENTI (montate su /api/utenti)
// isAuthenticated = serve il token; hasRole(...) = serve quel ruolo
// =====================================================================
import { Router } from 'express';
import { me, list } from './user.controller';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { hasRole } from '../../utils/auth/has-role.middleware';

const router = Router();
// profilo dell'utente loggato: basta essere autenticati
router.get('/me', isAuthenticated, me);
router.get('/', isAuthenticated, hasRole('academy_manager'), list);   // elenco dipendenti, per assegnare i corsi

export default router;
