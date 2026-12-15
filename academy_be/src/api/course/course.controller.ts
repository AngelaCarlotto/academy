// =====================================================================
// CONTROLLER DEI CORSI
// Ogni funzione: legge i dati dalla richiesta, chiama il service, risponde.
// In caso di errore lo passa a next(err) -> ci pensa l'errorHandler.
// =====================================================================
import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../utils/typed-request.interface';
import { CourseDTO, CourseQueryDTO } from './course.dto';
import courseService from './course.service';

// GET /api/corsi  -> elenco con i filtri della query string
export const list = async (req: TypedRequest<any, CourseQueryDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.list(req.query));
  } catch (err) { next(err); }
};

// GET /api/corsi/categorie -> elenco delle categorie
export const categories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.categories());
  } catch (err) { next(err); }
};

// GET /api/corsi/:id -> dettaglio di un corso
export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.getById(req.params.id));
  } catch (err) { next(err); }
};

// POST /api/corsi -> crea un corso, risponde 201
export const create = async (req: TypedRequest<CourseDTO>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await courseService.create(req.body));
  } catch (err) { next(err); }
};

// PUT /api/corsi/:id -> modifica un corso
export const update = async (req: TypedRequest<CourseDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.update(req.params.id, req.body));
  } catch (err) { next(err); }
};

// PUT /api/corsi/:id/disattiva -> active = false
export const deactivate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.setActive(req.params.id, false));
  } catch (err) { next(err); }
};

// PUT /api/corsi/:id/attiva -> active = true
export const activate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.setActive(req.params.id, true));
  } catch (err) { next(err); }
};

// DELETE /api/corsi/:id -> elimina, risponde 204 (nessun contenuto)
export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await courseService.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
};
