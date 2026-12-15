import { Router } from 'express';
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
import courseRouter from './course/course.router';
import assignmentRouter from './assignment/assignment.router';
import statsRouter from './stats/stats.router';

const router = Router();
router.use('/utenti', userRouter);
router.use('/utenti', authRouter);   // POST /api/utenti/register, /api/utenti/login
router.use('/corsi', courseRouter);
router.use('/assegnazioni-corsi', assignmentRouter);
router.use('/statistiche', statsRouter);

export default router;
