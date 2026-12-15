// =====================================================================
// MODELLO MONGOOSE DELLE CREDENZIALI (collezione "useridentities")
// =====================================================================
import mongoose, { Schema } from 'mongoose';
import { UserIdentity as iUserIdentity } from './user-identity.entity';

export const userIdentitySchema = new mongoose.Schema<iUserIdentity>({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  provider: { type: String, default: 'local' },
  credentials: {
    type: {
      username: { type: String, required: true },
      hashedPassword: { type: String, required: true }
    }
  }
});

// l'email deve essere univoca (requisito della traccia): lo garantisce anche il DB
userIdentitySchema.index({ 'credentials.username': 1 }, { unique: true });

// ogni volta che si fa findOne sulle credenziali, carica anche l'utente collegato
userIdentitySchema.pre('findOne', function (next) {
  this.populate('user');
  next();
});

export const UserIdentity = mongoose.model<iUserIdentity>('UserIdentity', userIdentitySchema);
