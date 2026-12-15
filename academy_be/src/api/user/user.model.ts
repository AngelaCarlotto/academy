// =====================================================================
// MODELLO MONGOOSE DELL'UTENTE (collezione "users")
// =====================================================================
import mongoose from 'mongoose';
import { User as iUser, ROLES } from './user.entity';

export const userSchema = new mongoose.Schema<iUser>({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ROLES, required: true }
});

// campo calcolato al volo (non salvato): nome + cognome
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

/**
 * Ripulisce l'oggetto quando viene convertito in JSON:
 * toglie _id e __v (resta il campo virtuale "id").
 */
const transform = (_: any, ret: any) => {
  delete ret._id;
  delete ret.__v;
  return ret;
};
userSchema.set('toJSON', { virtuals: true, transform });
userSchema.set('toObject', { virtuals: true, transform });

export const User = mongoose.model<iUser>('User', userSchema);
