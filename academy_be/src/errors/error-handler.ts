// =====================================================================
// GESTORE CENTRALE DEGLI ERRORI
// Express lo riconosce come error handler perché ha 4 parametri.
// Riceve ogni errore passato a next(err) e risponde con il codice giusto.
// =====================================================================
import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ValidationError } from './validation';
import { HttpError } from './http-errors';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  // 400: errori dei DTO, con il dettaglio di ogni campo
  if (err instanceof ValidationError) {
    return res.status(400).json({
      name: err.name,
      message: err.message,
      details: err.originalErrors.map(e => ({
        property: e.property, constraints: e.constraints, value: e.value
      }))
    });
  }
  // errori lanciati dai service (400, 403, 404, 409): usa lo status dell'errore
  if (err instanceof HttpError) {
    return res.status(err.status).json({ name: err.name, message: err.message });
  }
  // 400: vincoli dello schema Mongoose non rispettati
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ name: 'ValidationError', message: err.message });
  }
  // id non valido (non è un ObjectId): per il client è come una risorsa inesistente
  if (err instanceof mongoose.Error.CastError) {
    return res.status(404).json({ name: 'NotFound', message: 'risorsa non trovata' });
  }
  // qualsiasi altro errore: si stampa nei log e si risponde 500
  console.error(err);
  res.status(500).json({ name: 'InternalServerError', message: 'errore interno' });
};
