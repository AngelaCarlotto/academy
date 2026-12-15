// =====================================================================
// CONFIGURAZIONE DI EXPRESS
// Crea l'applicazione e registra, IN ORDINE, i middleware che ogni
// richiesta attraversa. L'ordine conta: l'errorHandler va per ultimo.
// =====================================================================
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
// registra in Passport le strategie 'local' (login) e 'jwt' (rotte protette)
import './utils/auth/auth-handlers';
import routes from './api/routes';
import { errorHandler } from './errors/error-handler';

// crea l'applicazione Express
const app = express();
// CORS: permette al frontend (anche su un altro dominio) di chiamare le API
app.use(cors());
// scrive nei log una riga per ogni richiesta, es. "POST /api/utenti/login 401"
app.use(morgan('tiny'));
// trasforma il body JSON della richiesta in un oggetto disponibile in req.body
app.use(bodyParser.json());
// rotta di controllo: aprendo l'URL base si vede se il server è acceso
app.get('/', (req, res) => res.json({ name: 'Academy API', status: 'ok' }));
// tutte le API stanno sotto il prefisso /api (vedi api/routes.ts)
app.use('/api', routes);
// gestore centrale degli errori: trasforma ogni errore in una risposta JSON con il codice giusto
app.use(errorHandler);

export default app;
