export class HttpError extends Error {
  constructor(public status: number, name: string, message: string) {
    super(message);
    this.name = name;
  }
}
export class NotFoundError extends HttpError {
  constructor(message = 'risorsa non trovata') { super(404, 'NotFound', message); }
}
export class ForbiddenError extends HttpError {
  constructor(message = 'operazione non consentita') { super(403, 'Forbidden', message); }
}
export class ConflictError extends HttpError {
  constructor(message = 'conflitto') { super(409, 'Conflict', message); }
}
export class BadRequestError extends HttpError {
  constructor(message = 'richiesta non valida') { super(400, 'BadRequest', message); }
}
export class UserExistsError extends HttpError {
  constructor() { super(400, 'UserExists', 'email già in uso'); }
}
