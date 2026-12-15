// =====================================================================
// PUNTO DI INGRESSO DEL BACKEND
// È il file che parte con "npm start" / "npm run start:prod".
// 1. si connette a MongoDB usando MONGO_URI
// 2. solo se la connessione riesce, avvia il server HTTP sulla porta
// =====================================================================
// necessario a class-transformer/class-validator per leggere i decoratori dei DTO
import 'reflect-metadata';
import mongoose from 'mongoose';
import app from './app';
import { MONGO_URI } from './config';

// stampa nei log ogni query eseguita da Mongoose (utile per il debug, anche su Render)
mongoose.set('debug', true);
// connessione al database: è una Promise, quindi .then() se va bene e .catch() se fallisce
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to db');
    // Render passa la porta in process.env.PORT; in locale si usa la 3000
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => console.log(`Server listening on port ${port}`));
  })
  .catch(err => console.error(err));
