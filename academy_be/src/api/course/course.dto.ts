// =====================================================================
// DTO DEI CORSI
// Validati da validate() nel router: se non rispettati -> 400.
// =====================================================================
import { IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

// filtri facoltativi della lista: GET /api/corsi?categoria=...&attivo=true&q=...
export class CourseQueryDTO {
  @IsOptional() @IsString() categoria?: string;
  @IsOptional() @IsIn(['true', 'false']) attivo?: string;
  @IsOptional() @IsString() q?: string;
}

// usato sia per la creazione (POST) sia per la modifica (PUT)
export class CourseDTO {
  @IsString() @IsNotEmpty() title: string;
  @IsOptional() @IsString() description?: string;
  @IsString() @IsNotEmpty() category: string;
  @IsNumber() @IsPositive() durationHours: number;     // deve essere maggiore di zero
  @IsOptional() @IsBoolean() mandatory?: boolean;
  @IsOptional() @IsBoolean() active?: boolean;
}
