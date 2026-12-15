import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AssignmentInput, AssignmentService, Course } from '../../services/assignment.service';
import { CourseService } from '../../services/course.service';
import { Employee, UserService } from '../../services/user.service';

// la scadenza non può precedere la data di assegnazione
const dateRange = (group: AbstractControl): ValidationErrors | null => {
  const assignedAt = group.get('assignedAt')?.value;
  const dueDate = group.get('dueDate')?.value;
  return assignedAt && dueDate && dueDate < assignedAt ? { dateRange: true } : null;
};

@Component({
  selector: 'app-assignment-form',
  imports: [ReactiveFormsModule, NgIf, NgFor, RouterLink],
  templateUrl: './assignment-form.component.html',
})
export class AssignmentFormComponent implements OnInit {
  form: ReturnType<AssignmentFormComponent['buildForm']>;
  id: string | null;
  employees: Employee[] = [];
  courses: Course[] = [];
  currentCourseId = '';
  loading = false;
  saving = false;
  error = '';

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router,
              private assignmentSrv: AssignmentService, private courseSrv: CourseService,
              private userSrv: UserService, private cdr: ChangeDetectorRef) {
    this.form = this.buildForm();
    this.id = route.snapshot.paramMap.get('id');
  }

  private buildForm() {
    const q = this.route.snapshot.queryParamMap;
    return this.fb.group({
      employee: [q.get('employee') ?? '', Validators.required],
      course: [q.get('course') ?? '', Validators.required],
      assignedAt: [new Date().toISOString().slice(0, 10), Validators.required],
      dueDate: ['', Validators.required],
    }, { validators: dateRange });
  }

  // solo i corsi attivi sono assegnabili (in modifica resta visibile quello già assegnato)
  get selectableCourses() {
    return this.courses.filter(c => c.active || c.id === this.currentCourseId);
  }

  ngOnInit() {
    this.userSrv.employees().subscribe(e => { this.employees = e; this.cdr.markForCheck(); });
    this.courseSrv.list().subscribe(c => { this.courses = c; this.cdr.markForCheck(); });

    if (this.id) {
      this.loading = true;
      this.assignmentSrv.get(this.id).subscribe({
        next: a => {
          this.currentCourseId = a.course.id;
          this.form.patchValue({
            employee: a.employee.id,
            course: a.course.id,
            assignedAt: a.assignedAt.slice(0, 10),
            dueDate: a.dueDate.slice(0, 10),
          });
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: err => {
          this.error = err.error?.message ?? 'Assegnazione non trovata';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.error = '';
    const input = this.form.getRawValue() as AssignmentInput;
    const request$ = this.id ? this.assignmentSrv.update(this.id, input) : this.assignmentSrv.create(input);
    request$.subscribe({
      next: () => this.router.navigate(['/assignments']),
      error: err => {
        this.error = err.error?.message ?? 'Salvataggio non riuscito';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }
}
