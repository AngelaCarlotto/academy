// =====================================================================
// SERVICE DELLE STATISTICHE
// Calcola, per mese di assegnazione e categoria, quante assegnazioni ci
// sono, quante sono completate e la percentuale di completamento.
// =====================================================================
import { Assignment as AssignmentModel } from '../assignment/assignment.model';
import { Course as CourseModel } from '../course/course.model';
import { BadRequestError } from '../../errors/http-errors';

// una riga della risposta
export interface StatRow {
  mese: string;
  categoria: string;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;
}

// filtri possibili (dalla query string)
export interface StatsFilters {
  mese?: string;
  da?: string;
  a?: string;
  categoria?: string;
  dipendente?: string;
}

// dati minimi di un'assegnazione necessari al calcolo
type Row = { assignedAt: Date | string; status: string; course?: { category?: string } | null };

// Raggruppa per mese di assegnazione e categoria del corso.
// Le assegnazioni annullate non contano; i completamenti sono quelle del gruppo con stato "completed".
/**
 * Raggruppa le assegnazioni per "mese|categoria" usando una Map,
 * conta assegnazioni e completamenti e calcola la percentuale (2 decimali).
 * Le annullate non vengono contate. Il risultato è ordinato per mese e categoria.
 */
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

// primo giorno del mese "AAAA-MM" (UTC)
const monthStart = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1));
};
// primo giorno del mese successivo: serve come limite escluso (< ) del periodo
const nextMonthStart = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 1));
};

export class StatsService {

  /**
   * Statistiche per il referente.
   * 1. 400 se il mese iniziale (da) è dopo quello finale (a)
   * 2. costruisce la query: esclude le annullate, filtra per mese o periodo,
   *    dipendente e categoria
   * 3. legge le assegnazioni con la sola categoria del corso e chiama buildStats()
   */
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
