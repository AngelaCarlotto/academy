import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../utils/typed-request.interface';
import { CourseDTO, CourseQueryDTO } from './course.dto';
import courseService from './course.service';

export const list = async (req: TypedRequest<any, CourseQueryDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.list(req.query));
  } catch (err) { next(err); }
};

export const categories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.categories());
  } catch (err) { next(err); }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.getById(req.params.id));
  } catch (err) { next(err); }
};

export const create = async (req: TypedRequest<CourseDTO>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await courseService.create(req.body));
  } catch (err) { next(err); }
};

export const update = async (req: TypedRequest<CourseDTO>, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.update(req.params.id, req.body));
  } catch (err) { next(err); }
};

export const deactivate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.setActive(req.params.id, false));
  } catch (err) { next(err); }
};

export const activate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await courseService.setActive(req.params.id, true));
  } catch (err) { next(err); }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await courseService.remove(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
};
