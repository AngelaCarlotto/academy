import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, debounceTime } from 'rxjs';
import {
  Assignment, AssignmentService, Course, STATUS_BADGES, STATUS_LABELS,
} from '../../services/assignment.service';
import { CourseService } from '../../services/course.service';
import { Employee, UserService } from '../../services/user.service';

@Component({
  selector: 'app-assignments',
  imports: [ReactiveFormsModule, NgIf, NgFor, NgClass, DatePipe, RouterLink],
  templateUrl: './assignments.component.html',
})
export class AssignmentsComponent implements OnInit {
  filterForm: ReturnType<AssignmentsComponent['buildForm']>;

  assignments: Assignment[] = [];
  categories: string[] = [];
  courses: Course[] = [];
  employees: Employee[] = [];
  loading = false;
  error = '';
  success = '';
  busyId: string | null = null;

  statusLabels = STATUS_LABELS;
  statusBadges = STATUS_BADGES;

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private assignmentSrv: AssignmentService,
              private courseSrv: CourseService, private userSrv: UserService, private cdr: ChangeDetectorRef) {
    this.filterForm = this.buildForm();
  }

  private buildForm() {
    // i filtri possono arrivare dall'URL (es. dalla pagina dipendenti)
    const q = this.route.snapshot.queryParamMap;
    return this.fb.group({
      status: [''],
      category: [''],
      course: [q.get('course') ?? ''],
      employee: [q.get('employee') ?? ''],
    });
  }

  ngOnInit() {
    this.courseSrv.categories().subscribe(c => { this.categories = c; this.cdr.markForCheck(); });
    this.courseSrv.list().subscribe(c => { this.courses = c; this.cdr.markForCheck(); });
    this.userSrv.employees().subscribe(e => { this.employees = e; this.cdr.markForCheck(); });

    this.load();
    this.filterForm.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load() {
    this.loading = true;
    this.error = '';
    this.assignmentSrv.list(this.filterForm.getRawValue()).subscribe({
      next: list => {
        this.assignments = list;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Impossibile caricare le assegnazioni';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetFilters() {
    this.filterForm.reset({ status: '', category: '', course: '', employee: '' });
  }

  canEdit(a: Assignment) {
    return a.status === 'assigned' || a.status === 'expired';
  }

  cancel(a: Assignment) {
    if (!confirm(`Annullare l'assegnazione di "${a.course.title}" a ${a.employee.fullName}?`)) return;
    this.run(this.assignmentSrv.cancel(a.id), 'Assegnazione annullata.', a);
  }

  remove(a: Assignment) {
    if (!confirm(`Eliminare definitivamente l'assegnazione di "${a.course.title}" a ${a.employee.fullName}?`)) return;
    this.run(this.assignmentSrv.remove(a.id), 'Assegnazione eliminata.', a);
  }

  private run(action$: Observable<unknown>, message: string, a: Assignment) {
    this.busyId = a.id;
    this.success = '';
    this.error = '';
    action$.subscribe({
      next: () => {
        this.success = message;
        this.busyId = null;
        this.load();
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Operazione non riuscita';
        this.busyId = null;
        this.cdr.markForCheck();
      },
    });
  }
}
