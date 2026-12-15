import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, map, tap } from 'rxjs';
import { JWTService } from './jwt.service';

export type Role = 'employee' | 'academy_manager';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: Role;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser$ = new BehaviorSubject<User | null>(null);
  currentUser$ = this._currentUser$.asObservable();

  constructor(private jwtSrv: JWTService,
              private http: HttpClient,
              private router: Router) {
    if (this.jwtSrv.hasToken()) {
      this.fetchUser();
    }
  }

  isLoggedIn() {
    return this.jwtSrv.hasToken();
  }

  get currentUser() {
    return this._currentUser$.value;
  }

  hasRole(role: Role) {
    return this._currentUser$.value?.role === role;
  }

  login(email: string, password: string) {
    return this.http.post<{ user: User; token: string }>('/api/utenti/login', { email, password })
      .pipe(
        tap(res => this.jwtSrv.setToken(res.token)),
        tap(res => this._currentUser$.next(res.user)),
        map(res => res.user)
      );
  }

  register(data: RegisterData) {
    return this.http.post<User>('/api/utenti/register', data);
  }

  logout() {
    this.jwtSrv.removeToken();
    this._currentUser$.next(null);
    this.router.navigate(['/login']);
  }

  private fetchUser() {
    this.http.get<User>('/api/utenti/me').subscribe({
      next: user => this._currentUser$.next(user),
      error: () => {            // token scaduto o non valido
        this.jwtSrv.removeToken();
        this._currentUser$.next(null);
        this.router.navigate(['/login']);
      }
    });
  }
}
