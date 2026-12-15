import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Course } from './assignment.service';

export interface CourseFilters {
  categoria?: string | null;
  attivo?: string | null;   // 'true' | 'false'
  q?: string | null;
}

export interface CourseInput {
  title: string;
  description?: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private url = '/api/corsi';

  constructor(private http: HttpClient) {}

  list(filters: CourseFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });
    return this.http.get<Course[]>(this.url, { params });
  }

  categories() {
    return this.http.get<string[]>(`${this.url}/categorie`);
  }

  get(id: string) {
    return this.http.get<Course>(`${this.url}/${id}`);
  }

  create(input: CourseInput) {
    return this.http.post<Course>(this.url, input);
  }

  update(id: string, input: CourseInput) {
    return this.http.put<Course>(`${this.url}/${id}`, input);
  }

  deactivate(id: string) {
    return this.http.put<Course>(`${this.url}/${id}/disattiva`, {});
  }

  activate(id: string) {
    return this.http.put<Course>(`${this.url}/${id}/attiva`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
