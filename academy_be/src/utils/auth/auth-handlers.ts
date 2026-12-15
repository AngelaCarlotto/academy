// =====================================================================
// REGISTRAZIONE DELLE STRATEGIE PASSPORT
// Importare questi file basta a eseguire passport.use(...) per entrambe.
// =====================================================================
import './local/local-strategy';
import './jwt/jwt-strategy';
import { User as iUser } from '../../api/user/user.entity';

// dice a TypeScript che req.user ha la forma del nostro User (id, role, ...)
declare global {
  namespace Express {
    interface User extends iUser {}
  }
}
