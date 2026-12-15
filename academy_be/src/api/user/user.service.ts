// =====================================================================
// SERVICE DEGLI UTENTI
// Contiene la logica che parla con il database per gli utenti.
// =====================================================================
import * as bcrypt from 'bcrypt';
import { User as UserModel } from './user.model';
import { UserIdentity as UserIdentityModel } from '../../utils/auth/local/user-identity.model';
import { User, Role } from './user.entity';
import { UserExistsError } from '../../errors/http-errors';
import { normalizeEmail, emailMatcher } from '../../utils/auth/local/email';

export class UserService {

  /**
   * Crea un utente e le sue credenziali di accesso.
   * 1. controlla che l'email non sia già usata (anche con maiuscole diverse) -> altrimenti 400 UserExists
   * 2. cripta la password con bcrypt (10 = costo dell'hash)
   * 3. salva l'utente (User) e poi le credenziali (UserIdentity) collegate all'utente
   */
  async add(user: Omit<User, 'id' | 'fullName'>, credentials: { username: string; password: string }): Promise<User> {
    const existing = await UserIdentityModel.findOne({ 'credentials.username': emailMatcher(credentials.username) });
    if (existing) {
      throw new UserExistsError();
    }
    const hashedPassword = await bcrypt.hash(credentials.password, 10);
    const newUser = await UserModel.create(user);

    await UserIdentityModel.create({
      provider: 'local',
      user: newUser._id,
      credentials: { username: normalizeEmail(credentials.username), hashedPassword }
    });
    return newUser;
  }

  // cerca un utente per id
  getById(id: string) {
    return UserModel.findById(id);
  }

  // elenco utenti, eventualmente solo di un ruolo, ordinati per cognome
  list(role?: Role) {
    return UserModel.find(role ? { role } : {}).sort({ lastName: 1 });
  }
}

// si esporta una sola istanza, usata da controller e altri service
export default new UserService();
