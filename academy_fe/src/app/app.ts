import { Component } from '@angular/core';
import { AsyncPipe, NgIf } from '@angular/common';
import { Observable } from 'rxjs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, User } from './services/auth.service';
import { NavUserComponent } from './components/nav-user/nav-user.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AsyncPipe, NgIf, NavUserComponent],
  templateUrl: './app.html',
})
export class App {
  currentUser$: Observable<User | null>;

  constructor(private authSrv: AuthService) {
    this.currentUser$ = this.authSrv.currentUser$;
  }

  logout() { this.authSrv.logout(); }
}
