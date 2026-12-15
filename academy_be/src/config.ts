// =====================================================================
// CONFIGURAZIONE
// Legge la stringa di connessione al database dalle variabili d'ambiente.
// Su Render va impostata in Environment > MONGO_URI (stringa di Atlas).
// =====================================================================
// Stringa di connessione a MongoDB (il nome del database "academy" va in coda).
// Si può sovrascrivere da terminale: MONGO_URI="mongodb://..." npm run dev
export const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/academy';
