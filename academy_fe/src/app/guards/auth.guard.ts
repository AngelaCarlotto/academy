import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authSrv = inject(AuthService);
  if (authSrv.isLoggedIn()) {
    return true;
  }
  router.navigateByUrl('/login');
  return false;
};
