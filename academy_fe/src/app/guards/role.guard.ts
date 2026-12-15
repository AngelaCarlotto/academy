import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { AuthService, Role } from '../services/auth.service';

// aspetta che l'utente sia caricato (dopo un refresh della pagina arriva in modo asincrono)
export const roleGuard = (role: Role): CanActivateFn => () => {
  const router = inject(Router);
  const authSrv = inject(AuthService);
  return authSrv.currentUser$.pipe(
    filter(user => !!user),
    take(1),
    map(user => user!.role === role ? true : router.createUrlTree(['/dashboard']))
  );
};
