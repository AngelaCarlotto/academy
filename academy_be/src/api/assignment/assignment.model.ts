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

assignmentSchema.index({ course: 1, employee: 1 });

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
