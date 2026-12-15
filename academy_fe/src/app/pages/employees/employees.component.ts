import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Employee, UserService } from '../../services/user.service';

@Component({
  selector: 'app-employees',
  imports: [ReactiveFormsModule, NgIf, NgFor, RouterLink],
  templateUrl: './employees.component.html',
})
export class EmployeesComponent implements OnInit {
  employees: Employee[] = [];
  search = new FormControl('', { nonNullable: true });
  loading = true;
  error = '';

  constructor(private userSrv: UserService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.userSrv.employees().subscribe({
      next: employees => {
        this.employees = employees;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.error?.message ?? 'Impossibile caricare i dipendenti';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
    this.search.valueChanges.subscribe(() => this.cdr.markForCheck());
  }

  get filtered() {
    const q = this.search.value.trim().toLowerCase();
    return q
      ? this.employees.filter(e => `${e.fullName} ${e.email}`.toLowerCase().includes(q))
      : this.employees;
  }
}
