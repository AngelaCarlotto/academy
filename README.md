# Academy aziendale – gestione di percorsi formativi interni

Applicazione full-stack: **Express + TypeScript + MongoDB (Mongoose)** per il backend, **Angular + ng-bootstrap** per il frontend.

> Nota: la traccia d'esame chiede un database relazionale; per scelta dello studente è usato MongoDB.

## Struttura
```
academy/
├── academy_be/   backend (porta 3000)
├── academy_fe/   frontend Angular (porta 4200, proxy /api -> 3000)
├── postman/      collezione Postman per testare le API
└── README.md
```

## Avvio
Serve MongoDB in esecuzione su `mongodb://localhost:27017` (database `academy`; cambiabile con la variabile `MONGO_URI`).

```bash
# backend
cd academy_be
npm install
npm run seed        # azzera e popola il DB con dati di prova
npm run dev         # http://localhost:3000

# frontend (altro terminale)
cd academy_fe
npm install
npx ng serve        # http://localhost:4200
```
Se compare `ECONNREFUSED ::1` usa `MONGO_URI=mongodb://127.0.0.1:27017/academy npm run dev`.

Altri comandi: `npm run seed:add` (aggiunge dati senza cancellare), `npm run seed:add -- tua@email.it` (assegna 7 corsi di prova a un dipendente già registrato).

## Utenti di prova (creati dal seed)
| Ruolo | Email | Password |
|---|---|---|
| Referente Academy | referente@academy.it | referente123 |
| Dipendente | anna@academy.it, marco@, luca@, sara@, paolo@academy.it | dipendente123 |

Il form di registrazione crea un **dipendente**. Per creare un **referente** invia `POST /api/utenti/register` con `"role": "academy_manager"` (da Postman) oppure usa l'utente del seed. Le email sono case-insensitive.

## API (prefisso `/api`)
| Metodo | Percorso | Ruolo |
|---|---|---|
| POST | /utenti/register, /utenti/login | pubblico |
| GET | /utenti/me | autenticato |
| GET | /utenti | referente (elenco dipendenti) |
| GET, POST | /corsi | referente (filtri `categoria`, `attivo`, `q`) |
| GET | /corsi/categorie | referente |
| GET, PUT, DELETE | /corsi/:id | referente (DELETE → 409 se il corso ha assegnazioni) |
| PUT | /corsi/:id/disattiva, /corsi/:id/attiva | referente |
| GET | /assegnazioni-corsi | autenticato (il dipendente vede solo le sue; filtri `status`, `category`, `course`, `employee`, `dueFrom`, `dueTo`) |
| GET | /assegnazioni-corsi/:id | autenticato (403 se di un altro dipendente) |
| POST, PUT, DELETE | /assegnazioni-corsi[/:id] | referente |
| PUT | /assegnazioni-corsi/:id/annulla | referente |
| PUT | /assegnazioni-corsi/:id/completa | dipendente (solo le proprie) |
| GET | /statistiche/academy | referente (filtri `mese`, `da`, `a` in `YYYY-MM`, `categoria`, `dipendente`) |

## Regole di business
- Durata del corso > 0; un corso con assegnazioni non si elimina (si disattiva).
- Non si assegna un corso non attivo; la scadenza non può precedere la data di assegnazione.
- Non si assegna due volte lo stesso corso allo stesso dipendente se il precedente non è completato.
- Stato **scaduto** calcolato: assegnato con scadenza passata.
- Assegnazioni completate/annullate non modificabili; quelle completate non si eliminano.
- Statistiche: raggruppate per mese di assegnazione e categoria; le annullate non contano.

## Test API con Postman
Importa `postman/Academy.postman_collection.json`, esegui prima `npm run seed`, poi lancia la collezione con il Collection Runner (cartelle in ordine 0 → 6). La cartella 0 effettua i login e salva token e id nelle variabili.
