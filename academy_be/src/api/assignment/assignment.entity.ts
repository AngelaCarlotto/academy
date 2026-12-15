import { Types } from 'mongoose';
import { Course } from '../course/course.entity';
import { User } from '../user/user.entity';

export type AssignmentStatus = 'assigned' | 'completed' | 'expired' | 'cancelled';
export const ASSIGNMENT_STATUSES: AssignmentStatus[] = ['assigned', 'completed', 'expired', 'cancelled'];

export interface Assignment {
  id?: string;
  course: Types.ObjectId | string | Course;
  employee: Types.ObjectId | string | User;
  assignedAt: Date;
  dueDate: Date;
  status: AssignmentStatus;
  completedAt?: Date;
}
