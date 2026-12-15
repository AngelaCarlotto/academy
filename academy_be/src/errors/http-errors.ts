// =====================================================================
// ERRORI HTTP PERSONALIZZATI
// I service li lanciano con "throw new ..."; l'errorHandler legge
// "status" e risponde con quel codice e con { name, message }.
// =====================================================================
export class HttpError extends Error {
  constructor(public status: number, name: string, message: string) {
    super(message);
    this.name = name;
  }
}
// 404: risorsa non trovata
export class NotFoundError extends HttpError {
  constructor(message = 'risorsa non trovata') { super(404, 'NotFound', message); }
}
// 403: utente autenticato ma senza permesso
export class ForbiddenError extends HttpError {
  constructor(message = 'operazione non consentita') { super(403, 'Forbidden', message); }
}
// 409: l'operazione va contro una regola (duplicato, corso non attivo, ...)
export class ConflictError extends HttpError {
  constructor(message = 'conflitto') { super(409, 'Conflict', message); }
}
// 400: richiesta non valida per una regola di dominio (es. date)
export class BadRequestError extends HttpError {
  constructor(message = 'richiesta non valida') { super(400, 'BadRequest', message); }
}
// 400: email già registrata
export class UserExistsError extends HttpError {
  constructor() { super(400, 'UserExists', 'email già in uso'); }
}
