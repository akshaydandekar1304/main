import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { InstitutionAuth } from './institution-auth';

export const institutionAuthGuard: CanActivateChildFn = () =>
  !!inject(InstitutionAuth).institution() || inject(Router).createUrlTree(['/login']);

export const signedOutInstitutionGuard: CanActivateFn = () =>
  !inject(InstitutionAuth).institution() || inject(Router).createUrlTree(['/']);
