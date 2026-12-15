// =====================================================================
// MIDDLEWARE isAuthenticated
// Da mettere sulle rotte che richiedono il login: usa la strategia jwt.
// Token mancante, scaduto o non valido -> 401 Unauthorized.
// =====================================================================
import passport from 'passport';
export const isAuthenticated = passport.authenticate('jwt', { session: false });
