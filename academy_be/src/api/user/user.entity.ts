// =====================================================================
// ENTITÀ UTENTE
// Tipo TypeScript dell'utente e dei ruoli possibili.
// Email e password NON sono qui: stanno in UserIdentity (utils/auth/local).
// =====================================================================
// employee = dipendente, academy_manager = referente Academy
export type Role = 'employee' | 'academy_manager';
// stessi ruoli come array, usato per la validazione (@IsIn) e per l'enum dello schema
export const ROLES: Role[] = ['employee', 'academy_manager'];

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: Role;
}
