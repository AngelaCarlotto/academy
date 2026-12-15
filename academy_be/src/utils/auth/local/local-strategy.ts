// =====================================================================
// STRATEGIA PASSPORT "LOCAL" (usata solo dal login)
// Riceve email e password dal body e verifica che siano corrette.
// =====================================================================
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import * as bcrypt from 'bcrypt';
import { UserIdentity } from './user-identity.model';
import { emailMatcher } from './email';

passport.use(
  new LocalStrategy(
    // Passport di default cerca "username": qui gli diciamo di usare il campo "email"
    { usernameField: 'email', passwordField: 'password', session: false },
    /**
     * Funzione di verifica:
     * 1. cerca le credenziali con quell'email (senza distinguere maiuscole)
     * 2. confronta la password con l'hash salvato usando bcrypt.compare
     * done(null, user) = login riuscito; done(null, false, msg) = credenziali sbagliate
     */
    async (email, password, done) => {
      try {
        const identity = await UserIdentity.findOne({ 'credentials.username': emailMatcher(email) });
        if (!identity) {
          return done(null, false, { message: 'credenziali non valide' });
        }
        const match = await bcrypt.compare(password, identity.credentials.hashedPassword);
        if (!match) {
          return done(null, false, { message: 'credenziali non valide' });
        }
        done(null, identity.toObject().user);
      } catch (err) { done(err); }
    }
  )
);
