import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';
import {
  Assignment, AssignmentService, STATUS_BADGES, STATUS_LABELS,
} from '../../services/assignment.service';

@Component({
  selector: 'app-my-courses',
  imports: [ReactiveFormsModule, NgIf, NgFor, NgClass, DatePipe, RouterLink],
  templateUrl: './my-courses.component.html',
})
export class MyCoursesComponent implements OnInit {
  filterForm: ReturnType<MyCoursesComponent['buildForm']>;

  assignments: Assignment[] = [];
  categories: string[] = [];        // si accumulano dalle risposte: la prima richiesta è senza filtri
  loading = false;
  error = '';
  success = '';
  completingId: string | null = null;

  statusLabels = STATUS_LABELS;
  statusBadges = STATUS_BADGES;

  constructor(private fb: FormBuilder, private assignmentSrv: AssignmentService, private cdr: ChangeDetectorRef) {
    this.filterForm = this.buildForm();
  }

  private buildForm() {
    return this.fb.group({
      status: [''],
      category: [''],
      dueFrom: [''],
      dueTo: [''],
    });
  }

  ngOnInit() {
    this.load();
    this.filterForm.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load() {
    this.loading = true;
    this.error = '';
    this.assignmentSrv.list(this.filterForm.getRawValue()).subscribe({
      next: list => {
        this.assignments = list;
        const known = new Set(this.categories);
        list.forEach(a => known.add(a.course.category));
        this.categories = [...known].sort();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Impossibile caricare i corsi';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetFilters() {
    this.filterForm.reset({ status: '', category: '', dueFrom: '', dueTo: '' });
  }

  canComplete(a: Assignment) {
    return a.status === 'assigned' || a.status === 'expired';
  }

  complete(a: Assignment) {
    if (!confirm(`Segnare come completato il corso "${a.course.title}"?`)) return;
    this.completingId = a.id;
    this.success = '';
    this.error = '';
    this.assignmentSrv.complete(a.id).subscribe({
      next: () => {
        this.success = `Corso "${a.course.title}" segnato come completato.`;
        this.completingId = null;
        this.cdr.markForCheck();
        this.load();
      },
      error: err => {
        this.error = err.error?.message ?? 'Operazione non riuscita';
        this.completingId = null;
        this.cdr.markForCheck();
      },
    });
  }
}
