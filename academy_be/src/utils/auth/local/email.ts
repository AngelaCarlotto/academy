// =====================================================================
// UTILITY PER LE EMAIL
// =====================================================================
// toglie gli spazi e mette tutto in minuscolo prima di salvare l'email
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

// rende sicuri i caratteri speciali (es. il punto) prima di creare la RegExp
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// confronto case-insensitive (compatibile con email salvate in precedenza con maiuscole)
export const emailMatcher = (email: string) => new RegExp(`^${escapeRegex(email.trim())}$`, 'i');
