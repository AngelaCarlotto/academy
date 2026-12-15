import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { hasRole } from '../../utils/auth/has-role.middleware';
import { validate } from '../../utils/validation.middleware';
import { AssignmentQueryDTO } from './assignment.dto';
import { list, getById, complete } from './assignment.controller';

const router = Router();
router.use(isAuthenticated);

router.get('/', validate(AssignmentQueryDTO, 'query'), list);
router.get('/:id', getById);
router.put('/:id/completa', hasRole('employee'), complete);   // solo il dipendente, e solo sui corsi propri

// da aggiungere nei prossimi passi (solo referente): POST /, PUT /:id, DELETE /:id, PUT /:id/annulla

export default router;
