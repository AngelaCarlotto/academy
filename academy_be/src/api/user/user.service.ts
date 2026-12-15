import * as bcrypt from 'bcrypt';
import { User as UserModel } from './user.model';
import { UserIdentity as UserIdentityModel } from '../../utils/auth/local/user-identity.model';
import { User, Role } from './user.entity';
import { UserExistsError } from '../../errors/http-errors';
import { normalizeEmail, emailMatcher } from '../../utils/auth/local/email';

export class UserService {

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

  getById(id: string) {
    return UserModel.findById(id);
  }

  list(role?: Role) {
    return UserModel.find(role ? { role } : {}).sort({ lastName: 1 });
  }
}

export default new UserService();
