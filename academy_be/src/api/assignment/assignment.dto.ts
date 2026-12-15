// =====================================================================
// DTO DELLE ASSEGNAZIONI
// =====================================================================
import { IsDateString, IsIn, IsMongoId, IsOptional, IsString } from 'class-validator';
import { ASSIGNMENT_STATUSES, AssignmentStatus } from './assignment.entity';

// filtri della lista assegnazioni (query string)
export class AssignmentQueryDTO {
  @IsOptional() @IsIn(ASSIGNMENT_STATUSES) status?: AssignmentStatus;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsMongoId() course?: string;
  @IsOptional() @IsMongoId() employee?: string;
  @IsOptional() @IsDateString() dueFrom?: string;   // scadenza dal (YYYY-MM-DD)
  @IsOptional() @IsDateString() dueTo?: string;     // scadenza fino al (YYYY-MM-DD, incluso)
}

// body di POST /api/assegnazioni-corsi
export class CreateAssignmentDTO {
  @IsMongoId() course: string;
  @IsMongoId() employee: string;
  @IsOptional() @IsDateString() assignedAt?: string;   // se omessa: oggi
  @IsDateString() dueDate: string;
}

// body di PUT /api/assegnazioni-corsi/:id (la scadenza è obbligatoria, il resto facoltativo)
export class UpdateAssignmentDTO {
  @IsOptional() @IsMongoId() course?: string;
  @IsOptional() @IsMongoId() employee?: string;
  @IsOptional() @IsDateString() assignedAt?: string;
  @IsDateString() dueDate: string;
}
