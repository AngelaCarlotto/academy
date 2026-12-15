import { Assignment as AssignmentModel } from './assignment.model';
import { Course as CourseModel } from '../course/course.model';
import { AssignmentStatus } from './assignment.entity';
import { User } from '../user/user.entity';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../errors/http-errors';

export interface AssignmentFilters {
  status?: AssignmentStatus;
  category?: string;
  course?: string;
  employee?: string;
  dueFrom?: string;
  dueTo?: string;
}

const employeeIdOf = (a: any): string => (a.employee?.id ?? String(a.employee));

export class AssignmentService {

  async list(filters: AssignmentFilters) {
    const and: any[] = [];

    if (filters.employee) and.push({ employee: filters.employee });
    if (filters.course) and.push({ course: filters.course });
    if (filters.category) {
      const courseIds = await CourseModel.find({ category: filters.category }).distinct('_id');
      and.push({ course: { $in: courseIds } });
    }

    // "Scaduto" non è salvato: è un'assegnazione ancora "assigned" con scadenza passata
    const now = new Date();
    switch (filters.status) {
      case 'expired':
        and.push({ status: 'assigned', dueDate: { $lt: now } });
        break;
      case 'assigned':
        and.push({ status: 'assigned', dueDate: { $gte: now } });
        break;
      case 'completed':
      case 'cancelled':
        and.push({ status: filters.status });
        break;
    }

    if (filters.dueFrom) and.push({ dueDate: { $gte: new Date(filters.dueFrom) } });
    if (filters.dueTo) {
      const to = new Date(filters.dueTo);
      to.setUTCHours(23, 59, 59, 999);          // la data finale è inclusa
      and.push({ dueDate: { $lte: to } });
    }

    return AssignmentModel.find(and.length ? { $and: and } : {})
      .sort({ dueDate: 1 })
      .populate('course')
      .populate('employee');
  }

  // il dipendente può leggere solo le proprie assegnazioni, il referente tutte
  async getFor(id: string, user: User) {
    const assignment = await AssignmentModel.findById(id).populate('course').populate('employee');
    if (!assignment) {
      throw new NotFoundError('assegnazione non trovata');
    }
    if (user.role === 'employee' && employeeIdOf(assignment) !== user.id) {
      throw new ForbiddenError('non puoi accedere alle assegnazioni di altri dipendenti');
    }
    return assignment;
  }

  async complete(id: string, user: User) {
    const assignment = await this.getFor(id, user);

    if (employeeIdOf(assignment) !== user.id) {
      throw new ForbiddenError('puoi completare solo i corsi assegnati a te');
    }
    if (assignment.status === 'completed') {
      throw new ConflictError('il corso è già stato completato');
    }
    if (assignment.status === 'cancelled') {
      throw new ConflictError('l\'assegnazione è stata annullata');
    }

    const completedAt = new Date();
    if (completedAt < assignment.assignedAt) {
      throw new BadRequestError('la data di completamento non può precedere la data di assegnazione');
    }
    assignment.status = 'completed';
    assignment.completedAt = completedAt;
    await assignment.save();
    return assignment;
  }
}

export default new AssignmentService();
