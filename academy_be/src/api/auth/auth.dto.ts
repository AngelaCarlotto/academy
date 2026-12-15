// =====================================================================
// DTO DI AUTENTICAZIONE
// Descrivono cosa deve contenere il body. I decoratori di class-validator
// vengono controllati da validate(): se un campo non va bene -> 400.
// =====================================================================
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Role, ROLES } from '../user/user.entity';

// body di POST /api/utenti/register
export class RegisterDTO {
  @IsString() @IsNotEmpty() firstName: string;
  @IsString() @IsNotEmpty() lastName: string;
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
  // opzionale: se omesso l'utente è un dipendente (il form del frontend non lo invia)
  @IsOptional() @IsIn(ROLES) role?: Role;
}

// body di POST /api/utenti/login (la strategia local legge proprio "email" e "password")
export class LoginDTO {
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
}
