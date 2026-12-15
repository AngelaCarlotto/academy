// Le date "di calendario" (assegnazione, scadenza) sono salvate a mezzogiorno UTC:
// così si leggono con lo stesso giorno in qualsiasi fuso orario.
export const dayKey = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

export const toNoonUTC = (input: string | Date) =>
  new Date(`${typeof input === 'string' ? input.slice(0, 10) : dayKey(input)}T12:00:00.000Z`);

export const todayNoonUTC = () => toNoonUTC(new Date());

// "Scaduto" = la scadenza è un giorno precedente a oggi (il giorno di scadenza non è ancora scaduto)
export const startOfTodayUTC = () => new Date(`${dayKey(new Date())}T00:00:00.000Z`);
