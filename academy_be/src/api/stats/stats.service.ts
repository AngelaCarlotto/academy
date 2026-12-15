import { Assignment as AssignmentModel } from '../assignment/assignment.model';
import { Course as CourseModel } from '../course/course.model';
import { BadRequestError } from '../../errors/http-errors';

export interface StatRow {
  mese: string;
  categoria: string;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;
}

export interface StatsFilters {
  mese?: string;
  da?: string;
  a?: string;
  categoria?: string;
  dipendente?: string;
}

type Row = { assignedAt: Date | string; status: string; course?: { category?: string } | null };

// Raggruppa per mese di assegnazione e categoria del corso.
// Le assegnazioni annullate non contano; i completamenti sono quelle del gruppo con stato "completed".
export const buildStats = (rows: Row[]): StatRow[] => {
  const groups = new Map<string, { mese: string; categoria: string; assegnate: number; completate: number }>();

  for (const r of rows) {
    if (r.status === 'cancelled' || !r.course?.category) continue;
    const mese = new Date(r.assignedAt).toISOString().slice(0, 7);
    const categoria = r.course.category;
    const key = `${mese}|${categoria}`;
    const g = groups.get(key) ?? { mese, categoria, assegnate: 0, completate: 0 };
    g.assegnate++;
    if (r.status === 'completed') g.completate++;
    groups.set(key, g);
  }

  return [...groups.values()]
    .sort((x, y) => x.mese.localeCompare(y.mese) || x.categoria.localeCompare(y.categoria))
    .map(g => ({
      mese: g.mese,
      categoria: g.categoria,
      numeroAssegnazioni: g.assegnate,
      numeroCompletamenti: g.completate,
      percentualeCompletamento: Math.round((g.completate / g.assegnate) * 10000) / 100
    }));
};

const monthStart = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1));
};
const nextMonthStart = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 1));
};

export class StatsService {

  async academy(f: StatsFilters): Promise<StatRow[]> {
    if (f.da && f.a && f.da > f.a) {
      throw new BadRequestError('il mese iniziale non può essere successivo al mese finale');
    }
    const and: any[] = [{ status: { $ne: 'cancelled' } }];

    if (f.mese) {
      and.push({ assignedAt: { $gte: monthStart(f.mese), $lt: nextMonthStart(f.mese) } });
    } else {
      if (f.da) and.push({ assignedAt: { $gte: monthStart(f.da) } });
      if (f.a) and.push({ assignedAt: { $lt: nextMonthStart(f.a) } });
    }
    if (f.dipendente) and.push({ employee: f.dipendente });
    if (f.categoria) {
      const courseIds = await CourseModel.find({ category: f.categoria }).distinct('_id');
      and.push({ course: { $in: courseIds } });
    }

    const rows = await AssignmentModel.find({ $and: and }).populate('course', 'category').lean();
    return buildStats(rows as any);
  }
}

export default new StatsService();
