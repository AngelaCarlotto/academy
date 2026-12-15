export type Role = 'employee' | 'academy_manager';
export const ROLES: Role[] = ['employee', 'academy_manager'];

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: Role;
}
