// =====================================================================
// CONTROLLER DELLE ASSEGNAZIONI
// =====================================================================
import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../utils/typed-request.interface';
import { AssignmentQueryDTO, CreateAssignmentDTO, UpdateAssignmentDTO } from './assignment.dto';
import assignmentService from './assignment.service';

/**
 * GET /api/assegnazioni-corsi
 * Referente: tutte le assegnazioni con i filtri richiesti.
 * Dipendente: solo le proprie (il filtro employee viene forzato al suo id).
 */
export const list = async (req: TypedRequest<any, AssignmentQueryDTO>, res: Response, next: NextFunction) => {
  try {
    const filters = { ...req.query };
    // il dipendente vede SOLO le proprie assegnazioni, qualunque filtro invii
    if (req.user!.role === 'employee') {
      filters.employee = req.user!.id;
    }
    res.json(await assignmentService.list(filters));
  } catch (err) { next(err); }
};

// GET /api/assegnazioni-corsi/:id -> dettaglio (con controllo dei permessi nel service)
export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.getFor(req.params.id, req.user!));
  } catch (err) { next(err); }
};

// POST /api/assegnazioni-corsi -> crea, risponde 201
export const create = async (req: TypedRequest<CreateAssignmentDTO>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await assignmentService.create(req.body));
  } catch (err) { next(err); }
};

// PUT /api/assegnazioni-corsi/:id -> modifica date, corso o dipendente
export const update = async (req: TypedRequest<UpdateAssignmentDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.update(req.params.id, req.body));
  } catch (err) { next(err); }
};

// PUT /api/assegnazioni-corsi/:id/annulla -> annulla
export const cancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.cancel(req.params.id));
  } catch (err) { next(err); }
};

// DELETE /api/assegnazioni-corsi/:id -> elimina, risponde 204
export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await assignmentService.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
};

// PUT /api/assegnazioni-corsi/:id/completa -> il dipendente completa il proprio corso
export const complete = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.complete(req.params.id, req.user!));
  } catch (err) { next(err); }
};
