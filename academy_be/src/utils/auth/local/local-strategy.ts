import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import * as bcrypt from 'bcrypt';
import { UserIdentity } from './user-identity.model';
import { emailMatcher } from './email';

passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password', session: false },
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
