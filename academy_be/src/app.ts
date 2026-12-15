import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import './utils/auth/auth-handlers';
import routes from './api/routes';
import { errorHandler } from './errors/error-handler';

const app = express();
app.use(cors());
app.use(morgan('tiny'));
app.use(bodyParser.json());
app.get('/', (req, res) => res.json({ name: 'Academy API', status: 'ok' }));
app.use('/api', routes);
app.use(errorHandler);

export default app;
