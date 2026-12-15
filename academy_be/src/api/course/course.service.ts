// =====================================================================
// SERVICE DEI CORSI
// Logica del catalogo corsi: ricerca, creazione, modifica,
// attivazione/disattivazione ed eliminazione con i relativi controlli.
// =====================================================================
import { Course as CourseModel } from './course.model';
import { Assignment as AssignmentModel } from '../assignment/assignment.model';
import { ConflictError, NotFoundError } from '../../errors/http-errors';

// dati in ingresso per creare o modificare un corso
export interface CourseInput {
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  mandatory?: boolean;
  active?: boolean;
}

// filtri possibili della lista (arrivano dalla query string)
export interface CourseFilters {
  categoria?: string;
  attivo?: string;
  q?: string;
}

// rende sicuro il testo cercato dall'utente prima di usarlo in una RegExp
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class CourseService {

  /**
   * Elenco dei corsi con filtri facoltativi:
   * - categoria: uguale alla categoria indicata
   * - attivo: "true"/"false" (arriva come stringa dalla query)
   * - q: ricerca nel titolo, senza distinguere maiuscole/minuscole
   * Ordinati per categoria e poi per titolo.
   */
  list(f: CourseFilters) {
    const filter: any = {};
    if (f.categoria) filter.category = f.categoria;
    if (f.attivo !== undefined) filter.active = f.attivo === 'true';
    if (f.q) filter.title = new RegExp(escapeRegex(f.q), 'i');
    return CourseModel.find(filter).sort({ category: 1, title: 1 });
  }

  // elenco delle categorie distinte presenti nei corsi, in ordine alfabetico
  async categories() {
    const categories = (await CourseModel.distinct('category')) as string[];
    return categories.sort();
  }

  // cerca un corso per id; se non esiste lancia 404 "corso non trovato"
  async getById(id: string) {
    const course = await CourseModel.findById(id);
    if (!course) throw new NotFoundError('corso non trovato');
    return course;
  }

  /**
   * Crea un nuovo corso. Toglie gli spazi in più dai testi e applica i default
   * (mandatory = false, active = true se non indicati).
   */
  create(input: CourseInput) {
    return CourseModel.create({
      title: input.title.trim(),
      description: input.description?.trim(),
      category: input.category.trim(),
      durationHours: input.durationHours,
      mandatory: input.mandatory ?? false,
      active: input.active ?? true
    });
  }

  /**
   * Modifica un corso esistente (404 se non esiste).
   * Titolo, descrizione, categoria e durata vengono sempre sovrascritti;
   * mandatory e active solo se presenti nel body.
   */
  async update(id: string, input: CourseInput) {
    const course = await this.getById(id);
    course.title = input.title.trim();
    course.description = input.description?.trim();
    course.category = input.category.trim();
    course.durationHours = input.durationHours;
    if (input.mandatory !== undefined) course.mandatory = input.mandatory;
    if (input.active !== undefined) course.active = input.active;
    await course.save();
    return course;
  }

  // attiva (true) o disattiva (false) un corso: usato da /attiva e /disattiva
  async setActive(id: string, active: boolean) {
    const course = await this.getById(id);
    course.active = active;
    await course.save();
    return course;
  }

  // un corso con assegnazioni collegate non si elimina: si disattiva
  /**
   * Elimina un corso. Se esistono assegnazioni collegate NON lo elimina
   * e lancia 409: in quel caso il corso va disattivato, per non perdere lo storico.
   */
  async remove(id: string) {
    const course = await this.getById(id);
    if (await AssignmentModel.exists({ course: course._id })) {
      throw new ConflictError('il corso ha assegnazioni collegate e non può essere eliminato: puoi disattivarlo');
    }
    await course.deleteOne();
  }
}

export default new CourseService();
