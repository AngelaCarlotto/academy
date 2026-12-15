// =====================================================================
// UTILITY PER LE DATE
// =====================================================================
// Le date "di calendario" (assegnazione, scadenza) sono salvate a mezzogiorno UTC:
// così si leggono con lo stesso giorno in qualsiasi fuso orario.
// restituisce solo il giorno "AAAA-MM-GG" di una data (per confrontare giorni, non orari)
export const dayKey = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

// porta una data a mezzogiorno UTC dello stesso giorno
export const toNoonUTC = (input: string | Date) =>
  new Date(`${typeof input === 'string' ? input.slice(0, 10) : dayKey(input)}T12:00:00.000Z`);

// oggi a mezzogiorno UTC (data di assegnazione di default)
export const todayNoonUTC = () => toNoonUTC(new Date());

// "Scaduto" = la scadenza è un giorno precedente a oggi (il giorno di scadenza non è ancora scaduto)
export const startOfTodayUTC = () => new Date(`${dayKey(new Date())}T00:00:00.000Z`);
