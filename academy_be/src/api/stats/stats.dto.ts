import { IsMongoId, IsOptional, IsString, Matches } from 'class-validator';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export class StatsQueryDTO {
  @IsOptional() @Matches(MONTH, { message: 'mese deve avere il formato YYYY-MM' }) mese?: string;
  @IsOptional() @Matches(MONTH, { message: 'da deve avere il formato YYYY-MM' }) da?: string;   // periodo: dal mese
  @IsOptional() @Matches(MONTH, { message: 'a deve avere il formato YYYY-MM' }) a?: string;     // periodo: fino al mese (incluso)
  @IsOptional() @IsString() categoria?: string;
  @IsOptional() @IsMongoId() dipendente?: string;
}
