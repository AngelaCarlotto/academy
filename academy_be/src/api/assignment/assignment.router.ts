// =====================================================================
// ROTTE DELLE ASSEGNAZIONI (montate su /api/assegnazioni-corsi)
// Tutte richiedono il token; i ruoli cambiano rotta per rotta.
// =====================================================================
import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { hasRole } from '../../utils/auth/has-role.middleware';
import { validate } from '../../utils/validation.middleware';
import { AssignmentQueryDTO, CreateAssignmentDTO, UpdateAssignmentDTO } from './assignment.dto';
import { list, getById, create, update, cancel, remove, complete } from './assignment.controller';

const router = Router();
router.use(isAuthenticated);

// lettura: dipendente (solo le proprie) e referente (tutte)
router.get('/', validate(AssignmentQueryDTO, 'query'), list);
router.get('/:id', getById);

// il dipendente completa solo i corsi propri
router.put('/:id/completa', hasRole('employee'), complete);

// solo referente Academy
router.post('/', hasRole('academy_manager'), validate(CreateAssignmentDTO), create);
router.put('/:id/annulla', hasRole('academy_manager'), cancel);
router.put('/:id', hasRole('academy_manager'), validate(UpdateAssignmentDTO), update);
router.delete('/:id', hasRole('academy_manager'), remove);

export default router;
