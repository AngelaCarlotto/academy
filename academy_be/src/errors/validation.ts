// =====================================================================
// ERRORE DI VALIDAZIONE
// Raccoglie gli errori di class-validator in un unico Error.
// "message" unisce i messaggi di tutti i campi non validi.
// =====================================================================
import { ValidationError as OriginalValidationError } from 'class-validator';

export class ValidationError extends Error {
  originalErrors: OriginalValidationError[];
  constructor(errors: OriginalValidationError[]) {
    super();
    this.name = 'ValidationError';
    this.originalErrors = errors;
    this.message = errors.map(e => Object.values(e.constraints ?? {})).join('; ');
  }
}
