import { Component } from '@angular/core';
import { AsyncPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, catchError, filter, map, of, switchMap, take } from 'rxjs';
import { AuthService, User } from '../../services/auth.service';
import { Assignment, AssignmentService } from '../../services/assignment.service';

interface Deadlines {
  overdue: Assignment[];     // scaduti e non completati
  upcoming: Assignment[];    // prossime scadenze
  completed: number;
  open: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [AsyncPipe, NgIf, NgFor, DatePipe, RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  user$: Observable<User | null>;
  deadlines$: Observable<Deadlines | null>;

  constructor(private authSrv: AuthService, private assignmentSrv: AssignmentService) {
    this.user$ = this.authSrv.currentUser$;
    // le scadenze servono solo al dipendente
    this.deadlines$ = this.user$.pipe(
      filter(user => user?.role === 'employee'),
      take(1),
      switchMap(() => this.assignmentSrv.list()),
      map(list => ({
        overdue: list.filter(a => a.status === 'expired'),
        upcoming: list.filter(a => a.status === 'assigned').slice(0, 5),
        completed: list.filter(a => a.status === 'completed').length,
        open: list.filter(a => a.status === 'assigned' || a.status === 'expired').length,
      })),
      catchError(() => of(null))
    );
  }

  // giorni mancanti alla scadenza (negativo = già scaduto)
  daysLeft(dueDate: string) {
    const today = Date.parse(new Date().toISOString().slice(0, 10));
    return Math.round((Date.parse(dueDate.slice(0, 10)) - today) / 86400000);
  }

  daysLabel(dueDate: string) {
    const d = this.daysLeft(dueDate);
    if (d === 0) return 'scade oggi';
    if (d === 1) return 'scade domani';
    if (d > 1) return `tra ${d} giorni`;
    return d === -1 ? 'scaduto ieri' : `scaduto da ${-d} giorni`;
  }
}
