import mongoose, { Schema } from 'mongoose';
import { Course as iCourse } from './course.entity';

const courseSchema = new Schema<iCourse>({
  title: { type: String, required: true },
  description: String,
  category: { type: String, required: true },
  durationHours: { type: Number, required: true, min: [0.01, 'durationHours must be greater than 0'] },
  mandatory: { type: Boolean, default: false },
  active: { type: Boolean, default: true }
});

const transform = (_: any, ret: any) => {
  delete ret._id;
  delete ret.__v;
  return ret;
};
courseSchema.set('toJSON', { virtuals: true, transform });
courseSchema.set('toObject', { virtuals: true, transform });

export const Course = mongoose.model<iCourse>('Course', courseSchema);
