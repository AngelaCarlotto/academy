import { Course as CourseModel } from './course.model';
import { Assignment as AssignmentModel } from '../assignment/assignment.model';
import { ConflictError, NotFoundError } from '../../errors/http-errors';

export interface CourseInput {
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  mandatory?: boolean;
  active?: boolean;
}

export interface CourseFilters {
  categoria?: string;
  attivo?: string;
  q?: string;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class CourseService {

  list(f: CourseFilters) {
    const filter: any = {};
    if (f.categoria) filter.category = f.categoria;
    if (f.attivo !== undefined) filter.active = f.attivo === 'true';
    if (f.q) filter.title = new RegExp(escapeRegex(f.q), 'i');
    return CourseModel.find(filter).sort({ category: 1, title: 1 });
  }

  async categories() {
    const categories = (await CourseModel.distinct('category')) as string[];
    return categories.sort();
  }

  async getById(id: string) {
    const course = await CourseModel.findById(id);
    if (!course) throw new NotFoundError('corso non trovato');
    return course;
  }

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

  async setActive(id: string, active: boolean) {
    const course = await this.getById(id);
    course.active = active;
    await course.save();
    return course;
  }

  // un corso con assegnazioni collegate non si elimina: si disattiva
  async remove(id: string) {
    const course = await this.getById(id);
    if (await AssignmentModel.exists({ course: course._id })) {
      throw new ConflictError('il corso ha assegnazioni collegate e non può essere eliminato: puoi disattivarlo');
    }
    await course.deleteOne();
  }
}

export default new CourseService();
