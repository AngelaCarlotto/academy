// =====================================================================
// SERVICE DELLE ASSEGNAZIONI
// Tutta la logica e le regole delle assegnazioni:
// filtri, permessi sul singolo elemento, creazione, modifica,
// annullamento, eliminazione e completamento.
// =====================================================================
import { Assignment as AssignmentModel } from './assignment.model';
import { Course as CourseModel } from '../course/course.model';
import { User as UserModel } from '../user/user.model';
import { AssignmentStatus } from './assignment.entity';
import { User } from '../user/user.entity';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../errors/http-errors';
import { dayKey, startOfTodayUTC, toNoonUTC, todayNoonUTC } from '../../utils/dates';

// filtri possibili della lista (arrivano dalla query string)
export interface AssignmentFilters {
  status?: AssignmentStatus;
  category?: string;
  course?: string;
  employee?: string;
  dueFrom?: string;
  dueTo?: string;
}

// restituisce l'id del dipendente, sia che employee sia popolato sia che sia solo un id
const employeeIdOf = (a: any): string => (a.employee?.id ?? String(a.employee));
// aggiunge alla query il populate di corso e dipendente (nel JSON arrivano gli oggetti completi)
const populated = (query: any) => query.populate('course').populate('employee');

export class AssignmentService {

  /**
   * Elenco delle assegnazioni con filtri facoltativi (dipendente, corso, categoria,
   * stato, intervallo di scadenza). Ogni filtro aggiunge una condizione all'array "and".
   * Ordinate per scadenza.
   */
  async list(filters: AssignmentFilters) {
    const and: any[] = [];

    if (filters.employee) and.push({ employee: filters.employee });
    if (filters.course) and.push({ course: filters.course });
    // la categoria è nel corso: prima si trovano gli id dei corsi di quella categoria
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

    // intervallo di scadenza: dall'inizio del giorno dueFrom alla fine del giorno dueTo
    if (filters.dueFrom) and.push({ dueDate: { $gte: new Date(`${dayKey(filters.dueFrom)}T00:00:00.000Z`) } });
    if (filters.dueTo) and.push({ dueDate: { $lte: new Date(`${dayKey(filters.dueTo)}T23:59:59.999Z`) } });   // data finale inclusa

    return populated(AssignmentModel.find(and.length ? { $and: and } : {}).sort({ dueDate: 1 }));
  }

  // il dipendente può leggere solo le proprie assegnazioni, il referente tutte
  /**
   * Dettaglio di un'assegnazione per l'utente loggato.
   * - 404 se non esiste
   * - 403 se è un dipendente e l'assegnazione non è sua
   */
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

  /**
   * Crea un'assegnazione (solo referente). Controlli in ordine:
   * 1. scadenza non precedente all'assegnazione  -> 400
   * 2. il corso esiste ed è attivo               -> 404 / 409
   * 3. il dipendente esiste ed è un employee     -> 404 / 400
   * 4. non c'è già lo stesso corso in corso per lo stesso dipendente -> 409
   * Se assignedAt non è indicata vale oggi. Lo stato iniziale è "assigned".
   */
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

  /**
   * Modifica un'assegnazione (solo referente).
   * Si possono modificare solo quelle ancora in corso (non completate né annullate).
   * Ripete i controlli su date, corso, dipendente e duplicati solo per ciò che cambia.
   */
  async update(id: string, data: { course?: string; employee?: string; assignedAt?: string; dueDate: string }) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    this.checkEditable(assignment.status);

    const assignedAt = data.assignedAt ? toNoonUTC(data.assignedAt) : assignment.assignedAt;
    const dueDate = toNoonUTC(data.dueDate);
    this.checkDates(assignedAt, dueDate);

    const courseId = data.course ?? String(assignment.course);
    const employeeId = data.employee ?? String(assignment.employee);
    // true se cambia il corso o il dipendente: solo allora serve il controllo dei duplicati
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

  /**
   * Annulla un'assegnazione (solo referente): status = "cancelled".
   * 409 se è già annullata o già completata.
   */
  async cancel(id: string) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    if (assignment.status === 'cancelled') throw new ConflictError('l\'assegnazione è già annullata');
    if (assignment.status === 'completed') throw new ConflictError('non puoi annullare un\'assegnazione già completata');
    assignment.status = 'cancelled';
    await assignment.save();
    return populated(AssignmentModel.findById(id));
  }

  /**
   * Elimina un'assegnazione (solo referente).
   * Quelle completate non si eliminano (409) per conservare lo storico della formazione.
   */
  async remove(id: string) {
    const assignment = await AssignmentModel.findById(id);
    if (!assignment) throw new NotFoundError('assegnazione non trovata');
    if (assignment.status === 'completed') {
      throw new ConflictError('non puoi eliminare un\'assegnazione completata (conserva lo storico): usa l\'annullamento solo per quelle in corso');
    }
    await assignment.deleteOne();
  }

  // ---------- operazione del dipendente ----------

  /**
   * Il dipendente segna come completato un proprio corso.
   * - 403 se l'assegnazione non è sua
   * - 409 se è già completata o annullata
   * Imposta status = "completed" e completedAt = adesso.
   */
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

  // la scadenza non può essere un giorno precedente alla data di assegnazione -> 400
  private checkDates(assignedAt: Date, dueDate: Date) {
    if (dayKey(dueDate) < dayKey(assignedAt)) {
      throw new BadRequestError('la data di scadenza non può essere precedente alla data di assegnazione');
    }
  }

  // un'assegnazione completata o annullata non si può più modificare -> 409
  private checkEditable(status: AssignmentStatus) {
    if (status === 'completed' || status === 'cancelled') {
      throw new ConflictError('non è possibile modificare un\'assegnazione completata o annullata');
    }
  }

  // il corso deve esistere (404) ed essere attivo (409)
  private async checkCourse(courseId: string) {
    const course = await CourseModel.findById(courseId);
    if (!course) throw new NotFoundError('corso non trovato');
    if (!course.active) throw new ConflictError('un corso non attivo non può essere usato per nuove assegnazioni');
  }

  // l'utente deve esistere (404) e avere ruolo employee (400)
  private async checkEmployee(employeeId: string) {
    const employee = await UserModel.findById(employeeId);
    if (!employee) throw new NotFoundError('dipendente non trovato');
    if (employee.role !== 'employee') throw new BadRequestError('l\'utente selezionato non è un dipendente');
  }

  /**
   * Impedisce di assegnare di nuovo lo stesso corso allo stesso dipendente
   * se ne ha già uno in corso (409). In modifica si esclude l'assegnazione stessa (excludeId).
   */
  private async checkNotDuplicate(courseId: string, employeeId: string, excludeId?: string) {
    const filter: any = { course: courseId, employee: employeeId, status: 'assigned' };
    if (excludeId) filter._id = { $ne: excludeId };
    if (await AssignmentModel.exists(filter)) {
      throw new ConflictError('questo corso è già assegnato al dipendente e non ancora completato');
    }
  }
}

export default new AssignmentService();
