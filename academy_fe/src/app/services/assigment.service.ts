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
  dueFrom?: string | null;
  dueTo?: string | null;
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
  constructor(private http: HttpClient) {}

  list(filters: AssignmentFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Assignment[]>('/api/assegnazioni-corsi', { params });
  }

  get(id: string) {
    return this.http.get<Assignment>(`/api/assegnazioni-corsi/${id}`);
  }

  complete(id: string) {
    return this.http.put<Assignment>(`/api/assegnazioni-corsi/${id}/completa`, {});
  }
}
