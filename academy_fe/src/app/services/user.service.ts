import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}

  // elenco dipendenti (solo referente)
  employees() {
    return this.http.get<Employee[]>('/api/utenti');
  }
}
