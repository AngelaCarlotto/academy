// Stringa di connessione a MongoDB (il nome del database "academy" va in coda).
// Si può sovrascrivere da terminale: MONGO_URI="mongodb://..." npm run dev
export const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/academy';
