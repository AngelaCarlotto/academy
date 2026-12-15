import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

export type AssignmentStatus = 'assigned' | 'completed' | 'expired' | 'cancelled';

export interface Course {
  id: string;
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
  active: boolean;
}

export interface Assignment {
  id: string;
  course: Course;
  employee: { id: string; fullName: string };
  assignedAt: string;
  dueDate: string;
  status: AssignmentStatus;
  completedAt?: string;
}

export interface AssignmentFilters {
  status?: string | null;
  category?: string | null;
  course?: string | null;
  employee?: string | null;
  dueFrom?: string | null;
  dueTo?: string | null;
}

export interface AssignmentInput {
  course: string;
  employee: string;
  assignedAt?: string;
  dueDate: string;
}

export const STATUS_LABELS: Record<AssignmentStatus, string> = {
  assigned: 'Assegnato',
  completed: 'Completato',
  expired: 'Scaduto',
  cancelled: 'Annullato',
};

export const STATUS_BADGES: Record<AssignmentStatus, string> = {
  assigned: 'bg-primary',
  completed: 'bg-success',
  expired: 'bg-danger',
  cancelled: 'bg-secondary',
};

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private url = '/api/assegnazioni-corsi';

  constructor(private http: HttpClient) {}

  list(filters: AssignmentFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Assignment[]>(this.url, { params });
  }

  get(id: string) {
    return this.http.get<Assignment>(`${this.url}/${id}`);
  }

  // dipendente
  complete(id: string) {
    return this.http.put<Assignment>(`${this.url}/${id}/completa`, {});
  }

  // referente
  create(input: AssignmentInput) {
    return this.http.post<Assignment>(this.url, input);
  }

  update(id: string, input: AssignmentInput) {
    return this.http.put<Assignment>(`${this.url}/${id}`, input);
  }

  cancel(id: string) {
    return this.http.put<Assignment>(`${this.url}/${id}/annulla`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
