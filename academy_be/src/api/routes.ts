// =====================================================================
// ROUTER PRINCIPALE
// Collega ogni risorsa al suo percorso. In app.ts è montato su /api,
// quindi ad esempio courseRouter risponde su /api/corsi.
// =====================================================================
import { Router } from 'express';
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
import courseRouter from './course/course.router';
import assignmentRouter from './assignment/assignment.router';
import statsRouter from './stats/stats.router';

const router = Router();
// /api/utenti      -> GET /me, GET / (elenco dipendenti)
router.use('/utenti', userRouter);
router.use('/utenti', authRouter);   // POST /api/utenti/register, /api/utenti/login
// /api/corsi       -> catalogo corsi (solo referente)
router.use('/corsi', courseRouter);
// /api/assegnazioni-corsi -> assegnazioni dei corsi ai dipendenti
router.use('/assegnazioni-corsi', assignmentRouter);
// /api/statistiche -> statistiche per il referente
router.use('/statistiche', statsRouter);

export default router;
