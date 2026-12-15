import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { hasRole } from '../../utils/auth/has-role.middleware';
import { validate } from '../../utils/validation.middleware';
import { CourseDTO, CourseQueryDTO } from './course.dto';
import { list, categories, getById, create, update, deactivate, activate, remove } from './course.controller';

// tutto il catalogo è gestito solo dal referente Academy
const router = Router();
router.use(isAuthenticated, hasRole('academy_manager'));

router.get('/', validate(CourseQueryDTO, 'query'), list);
router.get('/categorie', categories);             // prima di '/:id'
router.get('/:id', getById);
router.post('/', validate(CourseDTO), create);
router.put('/:id/disattiva', deactivate);
router.put('/:id/attiva', activate);
router.put('/:id', validate(CourseDTO), update);
router.delete('/:id', remove);

export default router;
