import { Assignment as AssignmentModel } from './assignment.model';
import { Course as CourseModel } from '../course/course.model';
import { User as UserModel } from '../user/user.model';
import { AssignmentStatus } from './assignment.entity';
import { User } from '../user/user.entity';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../errors/http-errors';
import { dayKey, startOfTodayUTC, toNoonUTC, todayNoonUTC } from '../../utils/dates';

export interface AssignmentFilters {
  status?: AssignmentStatus;
  category?: string;
  course?: string;
  employee?: string;
  dueFrom?: string;
  dueTo?: string;
}

const employeeIdOf = (a: any): string => (a.employee?.id ?? String(a.employee));
const populated = (query: any) => query.populate('course').populate('employee');

export class AssignmentService {

  async list(filters: AssignmentFilters) {
    const and: any[] = [];

    if (filters.employee) and.push({ employee: filters.employee });
    if (filters.course) and.push({ course: filters.course });
    if (filters.category) {
      const courseIds = await CourseModel.find({ category: filters.category }).distinct('_id');
      and.push({ course: { $in: courseIds } });
    }

    // "Scaduto" non è salvato: è un'assegnazione ancora "assigned" con scadenza antecedente a oggi
    const today = startOfTodayUTC();
    switch (filters.status) {
      case 'expired':
        and.push({ status: 'assigned', dueDate: { $lt: today } });
        break;
      case 'assigned':
        and.push({ status: 'assigned', dueDate: { $gte: today } });
        break;
      case 'completed':
      case 'cancelled':
        and.push({ status: filters.status });
        break;
    }

    if (filters.dueFrom) and.push({ dueDate: { $gte: new Date(`${dayKey(filters.dueFrom)}T00:00:00.000Z`) } });
    if (filters.dueTo) and.push({ dueDate: { $lte: new Date(`${dayKey(filters.dueTo)}T23:59:59.999Z`) } });   // data finale inclusa

    return populated(AssignmentModel.find(and.length ? { $and: and } : {}).sort({ dueDate: 1 }));
  }

  // il dipendente può leggere solo le proprie assegnazioni, il referente tutte
  async getFor(id: string, user: User) {
    const assignment = await populated(AssignmentModel.findById(id));
    if (!assignment) {
      throw new NotFoundError('assegnazione non trovata');
    }
    if (user.role === 'employee' && employeeIdOf(assignment) !== user.id) {
      throw new ForbiddenError('non puoi accedere alle assegnazioni di altri dipendenti');
    }
    return assignment;
  }

  // ---------- operazioni del referente ----------

  async create(data: { course: string; employee: string; assignedAt?: string; dueDate: string }) {
    const assignedAt = data.assignedAt ? toNoonUTC(data.assignedAt) : todayNoonUTC();
    const dueDate = toNoonUTC(data.dueDate);
    this.checkDates(assignedAt, dueDate);

    await this.checkCourse(data.course);
    await this.checkEmployee(data.employee);
    await this.checkNotDuplicate(data.course, data.employee);

    const created = await AssignmentModel.create({
      course: data.course, employee: data.employee, assignedAt, dueDate, status: 'assigned'
    });
    return populated(AssignmentModel.findById(created.id));
  }

  async update(id: string, data: { course?: string; employee?: string; assignedAt?: string; dueDate: string }) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    this.checkEditable(assignment.status);

    const assignedAt = data.assignedAt ? toNoonUTC(data.assignedAt) : assignment.assignedAt;
    const dueDate = toNoonUTC(data.dueDate);
    this.checkDates(assignedAt, dueDate);

    const courseId = data.course ?? String(assignment.course);
    const employeeId = data.employee ?? String(assignment.employee);
    const changed = courseId !== String(assignment.course) || employeeId !== String(assignment.employee);
    if (courseId !== String(assignment.course)) await this.checkCourse(courseId);
    if (employeeId !== String(assignment.employee)) await this.checkEmployee(employeeId);
    if (changed) await this.checkNotDuplicate(courseId, employeeId, id);

    assignment.course = courseId;
    assignment.employee = employeeId;
    assignment.assignedAt = assignedAt;
    assignment.dueDate = dueDate;
    await assignment.save();
    return populated(AssignmentModel.findById(id));
  }

  async cancel(id: string) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    if (assignment.status === 'cancelled') throw new ConflictError('l\'assegnazione è già annullata');
    if (assignment.status === 'completed') throw new ConflictError('non puoi annullare un\'assegnazione già completata');
    assignment.status = 'cancelled';
    await assignment.save();
    return populated(AssignmentModel.findById(id));
  }

  async remove(id: string) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    if (assignment.status === 'completed') {
      throw new ConflictError('non puoi eliminare un\'assegnazione completata (conserva lo storico): usa l\'annullamento solo per quelle in corso');
    }
    await assignment.deleteOne();
  }

  // ---------- operazione del dipendente ----------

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
    if (dayKey(completedAt) < dayKey(assignment.assignedAt)) {
      throw new BadRequestError('la data di completamento non può precedere la data di assegnazione');
    }
    assignment.status = 'completed';
    assignment.completedAt = completedAt;
    await assignment.save();
    return assignment;
  }

  // ---------- controlli di dominio ----------

  private checkDates(assignedAt: Date, dueDate: Date) {
    if (dayKey(dueDate) < dayKey(assignedAt)) {
      throw new BadRequestError('la data di scadenza non può essere precedente alla data di assegnazione');
    }
  }

  private checkEditable(status: AssignmentStatus) {
    if (status === 'completed' || status === 'cancelled') {
      throw new ConflictError('non è possibile modificare un\'assegnazione completata o annullata');
    }
  }

  private async checkCourse(courseId: string) {
    const course = await CourseModel.findById(courseId);
    if (!course) throw new NotFoundError('corso non trovato');
    if (!course.active) throw new ConflictError('un corso non attivo non può essere usato per nuove assegnazioni');
  }

  private async checkEmployee(employeeId: string) {
    const employee = await UserModel.findById(employeeId);
    if (!employee) throw new NotFoundError('dipendente non trovato');
    if (employee.role !== 'employee') throw new BadRequestError('l\'utente selezionato non è un dipendente');
  }

  private async checkNotDuplicate(courseId: string, employeeId: string, excludeId?: string) {
    const filter: any = { course: courseId, employee: employeeId, status: 'assigned' };
    if (excludeId) filter._id = { $ne: excludeId };
    if (await AssignmentModel.exists(filter)) {
      throw new ConflictError('questo corso è già assegnato al dipendente e non ancora completato');
    }
  }
}

export default new AssignmentService();
