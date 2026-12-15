// =====================================================================
// ENTITÀ ASSEGNAZIONE
// Collega un corso a un dipendente, con data di assegnazione e scadenza.
// =====================================================================
import { Types } from 'mongoose';
import { Course } from '../course/course.entity';
import { User } from '../user/user.entity';

// assigned = da svolgere, completed = completato, expired = scaduto (calcolato), cancelled = annullato
export type AssignmentStatus = 'assigned' | 'completed' | 'expired' | 'cancelled';
export const ASSIGNMENT_STATUSES: AssignmentStatus[] = ['assigned', 'completed', 'expired', 'cancelled'];

export interface Assignment {
  id?: string;
  // può essere l'id del corso oppure il corso completo (dopo populate)
  course: Types.ObjectId | string | Course;
  employee: Types.ObjectId | string | User;
  assignedAt: Date;
  dueDate: Date;
  status: AssignmentStatus;
  // data di completamento, presente solo se status = completed
  completedAt?: Date;
}
