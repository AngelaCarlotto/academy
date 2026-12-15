// =====================================================================
// STRATEGIA PASSPORT "JWT" (usata da tutte le rotte protette)
// Legge il token dall'header Authorization: Bearer <token>, ne verifica
// la firma e mette l'utente corrispondente in req.user.
// =====================================================================
import passport from 'passport';
import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt';
import { User as UserModel } from '../../../api/user/user.model';

// chiave usata per firmare e verificare i token: su Render va impostata come variabile d'ambiente
export const JWT_SECRET = process.env.JWT_SECRET ?? 'academy_jwt_secret';

passport.use(
  new JwtStrategy(
    { jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: JWT_SECRET },
    // "token" è il payload già verificato: contiene l'id messo da jwt.sign() al login
    async (token, done) => {
      try {
        const user = await UserModel.findById(token.id);
        if (user) {
          return done(null, user.toObject());
        }
        done(null, false, { message: 'invalid token' });
      } catch (err) { done(err); }
    }
  )
);
