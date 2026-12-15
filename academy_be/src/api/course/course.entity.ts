// =====================================================================
// ENTITÀ CORSO
// Tipo TypeScript di un corso del catalogo.
// =====================================================================
export interface Course {
  id: string;
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  // true = corso obbligatorio
  mandatory: boolean;
  // false = corso disattivato: resta nello storico ma non si può assegnare
  active: boolean;
}
