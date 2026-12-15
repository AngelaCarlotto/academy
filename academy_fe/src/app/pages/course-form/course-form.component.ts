import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseInput, CourseService } from '../../services/course.service';

@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, NgIf, NgFor, RouterLink],
  templateUrl: './course-form.component.html',
})
export class CourseFormComponent implements OnInit {
  form: ReturnType<CourseFormComponent['buildForm']>;
  id: string | null;
  categories: string[] = [];
  loading = false;
  saving = false;
  error = '';

  constructor(private fb: FormBuilder, route: ActivatedRoute, private router: Router,
              private courseSrv: CourseService, private cdr: ChangeDetectorRef) {
    this.form = this.buildForm();
    this.id = route.snapshot.paramMap.get('id');
  }

  private buildForm() {
    return this.fb.group({
      title: ['', Validators.required],
      category: ['', Validators.required],
      description: [''],
      durationHours: [null as number | null, [Validators.required, Validators.min(0.01)]],
      mandatory: [false],
      active: [true],
    });
  }

  ngOnInit() {
    this.courseSrv.categories().subscribe(categories => {
      this.categories = categories;
      this.cdr.markForCheck();
    });

    if (this.id) {
      this.loading = true;
      this.courseSrv.get(this.id).subscribe({
        next: course => {
          this.form.patchValue({
            title: course.title,
            category: course.category,
            description: course.description ?? '',
            durationHours: course.durationHours,
            mandatory: course.mandatory,
            active: course.active,
          });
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
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.error = '';
    const input = this.form.getRawValue() as CourseInput;
    const request$ = this.id ? this.courseSrv.update(this.id, input) : this.courseSrv.create(input);
    request$.subscribe({
      next: () => this.router.navigate(['/courses']),
      error: err => {
        this.error = err.error?.message ?? 'Salvataggio non riuscito';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }
}
