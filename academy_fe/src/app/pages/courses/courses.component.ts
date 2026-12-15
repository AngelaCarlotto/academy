import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, debounceTime } from 'rxjs';
import { Course } from '../../services/assignment.service';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-courses',
  imports: [ReactiveFormsModule, NgIf, NgFor, NgClass, RouterLink],
  templateUrl: './courses.component.html',
})
export class CoursesComponent implements OnInit {
  filterForm: ReturnType<CoursesComponent['buildForm']>;

  courses: Course[] = [];
  categories: string[] = [];
  loading = false;
  error = '';
  success = '';
  busyId: string | null = null;

  constructor(private fb: FormBuilder, private courseSrv: CourseService, private cdr: ChangeDetectorRef) {
    this.filterForm = this.buildForm();
  }

  private buildForm() {
    return this.fb.group({ categoria: [''], attivo: [''], q: [''] });
  }

  ngOnInit() {
    this.loadCategories();
    this.load();
    this.filterForm.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  private loadCategories() {
    this.courseSrv.categories().subscribe(categories => {
      this.categories = categories;
      this.cdr.markForCheck();
    });
  }

  load() {
    this.loading = true;
    this.error = '';
    this.courseSrv.list(this.filterForm.getRawValue()).subscribe({
      next: courses => {
        this.courses = courses;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Impossibile caricare il catalogo';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetFilters() {
    this.filterForm.reset({ categoria: '', attivo: '', q: '' });
  }

  deactivate(c: Course) {
    if (!confirm(`Disattivare il corso "${c.title}"? Non potrà più essere assegnato.`)) return;
    this.run(this.courseSrv.deactivate(c.id), `Corso "${c.title}" disattivato.`, c);
  }

  activate(c: Course) {
    this.run(this.courseSrv.activate(c.id), `Corso "${c.title}" riattivato.`, c);
  }

  remove(c: Course) {
    if (!confirm(`Eliminare definitivamente il corso "${c.title}"?`)) return;
    this.run(this.courseSrv.remove(c.id), `Corso "${c.title}" eliminato.`, c);
  }

  private run(action$: Observable<unknown>, message: string, c: Course) {
    this.busyId = c.id;
    this.success = '';
    this.error = '';
    action$.subscribe({
      next: () => {
        this.success = message;
        this.busyId = null;
        this.loadCategories();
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
