// =====================================================================
// MIDDLEWARE DI VALIDAZIONE
// Uso nel router: validate(CourseDTO) per il body,
//                 validate(CourseQueryDTO, 'query') per la query string.
// =====================================================================
import { plainToClass } from 'class-transformer';
import { validate as classValidate } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../errors/validation';

/**
 * 1. trasforma i dati della richiesta in un'istanza del DTO (plainToClass)
 * 2. li controlla con i decoratori di class-validator
 * 3. se ci sono errori -> next(ValidationError) -> l'errorHandler risponde 400
 * 4. altrimenti sostituisce req.body / req.query con i dati validati e prosegue
 */
export const validate = <T extends object>(type: new () => T, origin: 'body' | 'query' = 'body') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const data = plainToClass(type, req[origin]);
    const errors = await classValidate(data);
    if (errors.length > 0) {
      next(new ValidationError(errors));
    } else {
      (req as any)[origin] = data;
      next();
    }
  };
};
