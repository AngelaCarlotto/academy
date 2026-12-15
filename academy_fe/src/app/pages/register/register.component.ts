import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  form: ReturnType<RegisterComponent['buildForm']>;

  error = '';
  loading = false;

  constructor(private fb: FormBuilder, private authSrv: AuthService, private router: Router, private cdr: ChangeDetectorRef) {
    this.form = this.buildForm();
  }

  private buildForm() {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  register() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.authSrv.register(this.form.getRawValue() as any).subscribe({
      next: () => this.router.navigate(['/login']),
      error: err => {
        this.error = err.error?.message ?? 'Errore di connessione';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
