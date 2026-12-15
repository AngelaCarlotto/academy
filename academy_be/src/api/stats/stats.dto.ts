// =====================================================================
// DTO DELLE STATISTICHE (query string)
// GET /api/statistiche/academy?mese=2026-12
// GET /api/statistiche/academy?da=2026-01&a=2026-12&categoria=...&dipendente=...
// =====================================================================
import { IsMongoId, IsOptional, IsString, Matches } from 'class-validator';

// formato mese AAAA-MM con mese da 01 a 12
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export class StatsQueryDTO {
  @IsOptional() @Matches(MONTH, { message: 'mese deve avere il formato YYYY-MM' }) mese?: string;
  @IsOptional() @Matches(MONTH, { message: 'da deve avere il formato YYYY-MM' }) da?: string;   // periodo: dal mese
  @IsOptional() @Matches(MONTH, { message: 'a deve avere il formato YYYY-MM' }) a?: string;     // periodo: fino al mese (incluso)
  @IsOptional() @IsString() categoria?: string;
  @IsOptional() @IsMongoId() dipendente?: string;
}
