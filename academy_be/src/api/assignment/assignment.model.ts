// =====================================================================
// MODELLO MONGOOSE DELL'ASSEGNAZIONE (collezione "assignments")
// course ed employee sono riferimenti (ref) ad altre collezioni:
// con .populate() vengono sostituiti dai documenti completi.
// =====================================================================
import mongoose, { Schema } from 'mongoose';
import { Assignment as iAssignment, ASSIGNMENT_STATUSES } from './assignment.entity';
import { startOfTodayUTC } from '../../utils/dates';

const assignmentSchema = new Schema<iAssignment>({
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAt: { type: Date, required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ASSIGNMENT_STATUSES, default: 'assigned' },
  completedAt: Date
});

// indice su corso+dipendente: velocizza il controllo dei duplicati
assignmentSchema.index({ course: 1, employee: 1 });

/**
 * Trasformazione del JSON in uscita:
 * - toglie _id e __v
 * - se l'assegnazione è ancora "assigned" ma la scadenza è passata, mostra "expired".
 *   Lo stato scaduto quindi non è salvato nel DB, è calcolato ogni volta.
 */
const transform = (_: any, ret: any) => {
  delete ret._id;
  delete ret.__v;
  // "Scaduto" non si salva: si deriva dalla scadenza, così non serve nessun job di aggiornamento
  if (ret.status === 'assigned' && new Date(ret.dueDate) < startOfTodayUTC()) {
    ret.status = 'expired';
  }
  return ret;
};
assignmentSchema.set('toJSON', { virtuals: true, transform });
assignmentSchema.set('toObject', { virtuals: true, transform });

export const Assignment = mongoose.model<iAssignment>('Assignment', assignmentSchema);
