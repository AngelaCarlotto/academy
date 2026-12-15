import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Role, ROLES } from '../user/user.entity';

export class RegisterDTO {
  @IsString() @IsNotEmpty() firstName: string;
  @IsString() @IsNotEmpty() lastName: string;
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
  // opzionale: se omesso l'utente è un dipendente (il form del frontend non lo invia)
  @IsOptional() @IsIn(ROLES) role?: Role;
}

export class LoginDTO {
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
}
