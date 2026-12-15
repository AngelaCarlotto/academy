import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { CourseService } from '../../services/course.service';
import { StatRow, StatsService } from '../../services/stats.service';
import { Employee, UserService } from '../../services/user.service';

@Component({
  selector: 'app-stats',
  imports: [ReactiveFormsModule, NgIf, NgFor],
  templateUrl: './stats.component.html',
})
export class StatsComponent implements OnInit {
  filterForm: ReturnType<StatsComponent['buildForm']>;

  rows: StatRow[] = [];
  categories: string[] = [];
  employees: Employee[] = [];
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private statsSrv: StatsService, private courseSrv: CourseService,
              private userSrv: UserService, private cdr: ChangeDetectorRef) {
    this.filterForm = this.buildForm();
  }

  private buildForm() {
    return this.fb.group({ da: [''], a: [''], categoria: [''], dipendente: [''] });
  }

  ngOnInit() {
    this.courseSrv.categories().subscribe(c => { this.categories = c; this.cdr.markForCheck(); });
    this.userSrv.employees().subscribe(e => { this.employees = e; this.cdr.markForCheck(); });
    this.load();
    this.filterForm.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load() {
    this.loading = true;
    this.error = '';
    this.statsSrv.academy(this.filterForm.getRawValue()).subscribe({
      next: rows => {
        this.rows = rows;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Impossibile caricare le statistiche';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetFilters() {
    this.filterForm.reset({ da: '', a: '', categoria: '', dipendente: '' });
  }

  get totalAssigned() { return this.rows.reduce((s, r) => s + r.numeroAssegnazioni, 0); }
  get totalCompleted() { return this.rows.reduce((s, r) => s + r.numeroCompletamenti, 0); }
  get totalPercent() {
    return this.totalAssigned ? Math.round((this.totalCompleted / this.totalAssigned) * 10000) / 100 : 0;
  }
}
