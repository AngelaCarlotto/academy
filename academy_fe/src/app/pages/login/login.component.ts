import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  loginForm: ReturnType<LoginComponent['buildForm']>;

  loginError = '';
  loading = false;

  constructor(private fb: FormBuilder, private authSrv: AuthService, private router: Router, private cdr: ChangeDetectorRef) {
    this.loginForm = this.buildForm();
    this.loginForm.valueChanges.subscribe(() => (this.loginError = ''));
  }

  private buildForm() {
    return this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, password } = this.loginForm.value;
    this.loading = true;
    this.authSrv.login(email!, password!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.loginError = err.error?.message ?? 'Errore di connessione';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
