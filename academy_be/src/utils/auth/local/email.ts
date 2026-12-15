export const normalizeEmail = (email: string) => email.trim().toLowerCase();

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// confronto case-insensitive (compatibile con email salvate in precedenza con maiuscole)
export const emailMatcher = (email: string) => new RegExp(`^${escapeRegex(email.trim())}$`, 'i');
