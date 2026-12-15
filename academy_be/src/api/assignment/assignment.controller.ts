import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../utils/typed-request.interface';
import { AssignmentQueryDTO, CreateAssignmentDTO, UpdateAssignmentDTO } from './assignment.dto';
import assignmentService from './assignment.service';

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

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.getFor(req.params.id, req.user!));
  } catch (err) { next(err); }
};

export const create = async (req: TypedRequest<CreateAssignmentDTO>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await assignmentService.create(req.body));
  } catch (err) { next(err); }
};

export const update = async (req: TypedRequest<UpdateAssignmentDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.update(req.params.id, req.body));
  } catch (err) { next(err); }
};

export const cancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.cancel(req.params.id));
  } catch (err) { next(err); }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await assignmentService.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
};

export const complete = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await assignmentService.complete(req.params.id, req.user!));
  } catch (err) { next(err); }
};
