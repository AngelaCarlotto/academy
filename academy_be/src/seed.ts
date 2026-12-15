// =====================================================================
// SEED: DATI DI PROVA
// Riempie il database indicato da MONGO_URI con utenti, corsi e
// assegnazioni di esempio, per provare frontend, filtri e statistiche.
// Si lancia da terminale (vedi i comandi qui sotto), non dal server.
// =====================================================================
import mongoose from 'mongoose';
import userService from './api/user/user.service';
import { User } from './api/user/user.model';
import { UserIdentity } from './utils/auth/local/user-identity.model';
import { Course } from './api/course/course.model';
import { Assignment } from './api/assignment/assignment.model';
import { AssignmentStatus } from './api/assignment/assignment.entity';
import { Role } from './api/user/user.entity';
import { MONGO_URI } from './config';
import { emailMatcher } from './utils/auth/local/email';

// npm run seed                          -> cancella tutto e ricrea i dati di test
// npm run seed:add                      -> NON cancella nulla: aggiunge solo ciò che manca
// npm run seed:add -- tua@email.it      -> come sopra, e assegna dei corsi di prova all'utente indicato
// --keep (usato da "npm run seed:add"): non cancella niente, aggiunge solo ciò che manca
const KEEP = process.argv.includes('--keep');
// email passate da riga di comando: a questi utenti verranno assegnati dei corsi di prova
const EXTRA_EMAILS = process.argv.slice(2).filter(a => a.includes('@'));

/**
 * Restituisce una data spostata di "offset" giorni rispetto a oggi (negativo = nel passato),
 * a mezzogiorno, così le assegnazioni hanno date realistiche rispetto al giorno in cui si lancia il seed.
 */
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(12, 0, 0, 0);
  return d;
};

// crea l'utente se manca (con --keep riusa quello esistente con la stessa email)
/**
 * Crea un utente con le sue credenziali, solo se non esiste già un utente con quella email.
 * Restituisce l'id dell'utente (nuovo o già esistente).
 */
const ensureUser = async (firstName: string, lastName: string, role: Role, email: string, password: string) => {
  const existing = await UserIdentity.findOne({ 'credentials.username': emailMatcher(email) });
  if (existing) return (existing.user as any).id as string;
  const user = await userService.add({ firstName, lastName, role }, { username: email, password });
  return user.id as string;
};

// crea il corso se manca un corso con lo stesso titolo
/**
 * Crea un corso solo se non ne esiste già uno con lo stesso titolo.
 * Restituisce l'id del corso (nuovo o già esistente).
 */
const ensureCourse = async (title: string, category: string, durationHours: number, mandatory: boolean, description: string, active = true) => {
  const existing = await Course.findOne({ title });
  if (existing) return existing.id as string;
  const course = await Course.create({ title, description, category, durationHours, mandatory, active });
  return course.id as string;
};

// forma di una riga di assegnazione da inserire
type Row = { course: string; employee: string; assignedAt: Date; dueDate: Date; status: AssignmentStatus; completedAt?: Date };

// con --keep non duplica la stessa coppia corso/dipendente
/**
 * Inserisce le assegnazioni nel database e restituisce quante ne ha aggiunte.
 * In modalità --keep salta le coppie corso/dipendente già presenti.
 */
const insertRows = async (rows: Row[]) => {
  let added = 0;
  for (const r of rows) {
    if (KEEP && await Assignment.exists({ course: r.course, employee: r.employee })) continue;
    await Assignment.create(r);
    added++;
  }
  return added;
};

/**
 * Funzione principale del seed:
 * connessione al DB -> (eventuale) svuotamento -> utenti -> corsi -> assegnazioni -> disconnessione.
 */
const seed = async () => {
  await mongoose.connect(MONGO_URI);

  // senza --keep si cancellano tutti i dati per ripartire da zero
  if (!KEEP) {
    await Promise.all([User.deleteMany({}), UserIdentity.deleteMany({}), Course.deleteMany({}), Assignment.deleteMany({})]);
  }
  // allinea gli indici del DB a quelli dichiarati negli schemi (es. email univoca)
  await Promise.all([UserIdentity.syncIndexes(), Assignment.syncIndexes()]);

  // ---------- utenti di test ----------
  await ensureUser('Giulia', 'Bianchi', 'academy_manager', 'referente@academy.it', 'referente123');
  const anna = await ensureUser('Anna', 'Verdi', 'employee', 'anna@academy.it', 'dipendente123');
  const marco = await ensureUser('Marco', 'Neri', 'employee', 'marco@academy.it', 'dipendente123');
  const luca = await ensureUser('Luca', 'Gialli', 'employee', 'luca@academy.it', 'dipendente123');
  const sara = await ensureUser('Sara', 'Rossi', 'employee', 'sara@academy.it', 'dipendente123');
  const paolo = await ensureUser('Paolo', 'Blu', 'employee', 'paolo@academy.it', 'dipendente123');

  // ---------- catalogo corsi (l'ultimo è disattivato: non assegnabile) ----------
  const sicurezza = await ensureCourse('Sicurezza sul lavoro - base', 'Sicurezza', 4, true, 'Formazione generale obbligatoria sulla sicurezza');
  const antincendio = await ensureCourse('Antincendio', 'Sicurezza', 8, true, 'Gestione delle emergenze e antincendio');
  const primoSoccorso = await ensureCourse('Primo soccorso', 'Sicurezza', 6, true, 'Nozioni di primo soccorso aziendale');
  const privacy = await ensureCourse('GDPR e protezione dei dati', 'Compliance', 3, true, 'Principi del GDPR applicati in azienda');
  const cyber = await ensureCourse('Cybersecurity awareness', 'Compliance', 2, true, 'Phishing, password e buone pratiche');
  const excel = await ensureCourse('Excel avanzato', 'Competenze digitali', 6, false, 'Tabelle pivot e formule avanzate');
  const powerbi = await ensureCourse('Power BI base', 'Competenze digitali', 8, false, 'Dashboard e reportistica');
  const comunicazione = await ensureCourse('Comunicazione efficace', 'Soft skills', 5, false, 'Comunicare in modo chiaro nel team');
  const leadership = await ensureCourse('Leadership e gestione del team', 'Soft skills', 10, false, 'Guidare e motivare un gruppo di lavoro');
  await ensureCourse('Vecchio corso ERP', 'Competenze digitali', 2, false, 'Corso dismesso', false);

  // ---------- assegnazioni: stati e mesi diversi (filtri, scadenze, statistiche) ----------
  // scorciatoia per costruire una riga: i numeri sono giorni rispetto a oggi
  const row = (course: string, employee: string, assigned: number, due: number, status: AssignmentStatus, completed?: number): Row =>
    ({ course, employee, assignedAt: day(assigned), dueDate: day(due), status, completedAt: completed !== undefined ? day(completed) : undefined });

  const rows: Row[] = [
    // Anna
    row(sicurezza, anna, -150, -120, 'completed', -130),
    row(antincendio, anna, -100, -70, 'completed', -75),
    row(privacy, anna, -30, 30, 'assigned'),
    row(excel, anna, -60, -10, 'assigned'),                 // scaduto
    row(cyber, anna, -8, 12, 'assigned'),
    // Marco
    row(sicurezza, marco, -150, -120, 'completed', -125),
    row(privacy, marco, -65, -35, 'assigned'),              // scaduto
    row(comunicazione, marco, -20, 40, 'assigned'),
    row(antincendio, marco, -40, 20, 'cancelled'),
    row(primoSoccorso, marco, -90, -60, 'completed', -62),
    // Luca
    row(sicurezza, luca, -35, 25, 'assigned'),
    row(excel, luca, -95, -60, 'completed', -65),
    row(comunicazione, luca, -5, 60, 'assigned'),
    row(powerbi, luca, -50, -20, 'assigned'),               // scaduto
    // Sara
    row(sicurezza, sara, -80, -50, 'completed', -55),
    row(cyber, sara, -45, -15, 'completed', -20),
    row(leadership, sara, -10, 50, 'assigned'),
    row(privacy, sara, -70, -40, 'assigned'),               // scaduto
    // Paolo
    row(antincendio, paolo, -120, -90, 'completed', -95),
    row(powerbi, paolo, -25, 35, 'assigned'),
    row(primoSoccorso, paolo, -15, 15, 'assigned'),
    row(excel, paolo, -55, -25, 'cancelled')
  ];
  const added = await insertRows(rows);

  // ---------- corsi di prova per gli utenti registrati a mano ----------
  // per ogni email passata da riga di comando aggiunge 7 assegnazioni con stati diversi
  for (const email of EXTRA_EMAILS) {
    const identity = await UserIdentity.findOne({ 'credentials.username': emailMatcher(email) });
    if (!identity) { console.log(`- ${email}: utente non trovato (registrati prima dal frontend)`); continue; }
    const u: any = identity.user;
    if (u.role !== 'employee') { console.log(`- ${email}: è un referente, le assegnazioni servono ai dipendenti`); continue; }
    if (await Assignment.exists({ employee: u.id })) { console.log(`- ${email}: ha già delle assegnazioni, nessuna aggiunta`); continue; }
    await insertRows([
      row(sicurezza, u.id, -60, -30, 'completed', -40),
      row(cyber, u.id, -20, 10, 'completed', -12),
      row(privacy, u.id, -10, 20, 'assigned'),
      row(comunicazione, u.id, -3, 4, 'assigned'),            // in scadenza
      row(excel, u.id, -50, -5, 'assigned'),                  // scaduto
      row(antincendio, u.id, -30, 10, 'cancelled'),
      row(leadership, u.id, -1, 45, 'assigned')
    ]);
    console.log(`- ${email}: aggiunte 7 assegnazioni di prova`);
  }

  console.log(KEEP ? 'Seed in modalità aggiunta: nulla è stato cancellato.' : 'Seed completo: database ricreato.');
  console.log(`Assegnazioni aggiunte nei dati base: ${added}/${rows.length}`);
  await mongoose.disconnect();
};

// avvia il seed; se c'è un errore lo stampa e chiude il processo con codice 1
seed().catch(err => { console.error(err); process.exit(1); });
