import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ValidationError } from './validation';
import { HttpError } from './http-errors';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ValidationError) {
    return res.status(400).json({
      name: err.name,
      message: err.message,
      details: err.originalErrors.map(e => ({
        property: e.property, constraints: e.constraints, value: e.value
      }))
    });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ name: err.name, message: err.message });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ name: 'ValidationError', message: err.message });
  }
  // id non valido (non è un ObjectId): per il client è come una risorsa inesistente
  if (err instanceof mongoose.Error.CastError) {
    return res.status(404).json({ name: 'NotFound', message: 'risorsa non trovata' });
  }
  console.error(err);
  res.status(500).json({ name: 'InternalServerError', message: 'errore interno' });
};
