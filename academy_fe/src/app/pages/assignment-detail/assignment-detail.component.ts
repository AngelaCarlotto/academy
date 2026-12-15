import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe, NgClass, NgIf } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Assignment, AssignmentService, STATUS_BADGES, STATUS_LABELS,
} from '../../services/assignment.service';

@Component({
  selector: 'app-assignment-detail',
  imports: [NgIf, NgClass, DatePipe, RouterLink],
  templateUrl: './assignment-detail.component.html',
})
export class AssignmentDetailComponent implements OnInit {
  assignment: Assignment | null = null;
  loading = true;
  error = '';
  success = '';
  completing = false;

  statusLabels = STATUS_LABELS;
  statusBadges = STATUS_BADGES;

  constructor(private route: ActivatedRoute, private assignmentSrv: AssignmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.load();
  }

  private load() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.assignmentSrv.get(id).subscribe({
      next: a => {
        this.assignment = a;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Corso non trovato';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get canComplete() {
    return this.assignment?.status === 'assigned' || this.assignment?.status === 'expired';
  }

  complete() {
    if (!this.assignment || !confirm(`Segnare come completato il corso "${this.assignment.course.title}"?`)) return;
    this.completing = true;
    this.error = '';
    this.assignmentSrv.complete(this.assignment.id).subscribe({
      next: a => {
        this.assignment = a;
        this.success = 'Corso segnato come completato.';
        this.completing = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Operazione non riuscita';
        this.completing = false;
        this.cdr.markForCheck();
      },
    });
  }
}
