import { Routes } from '@angular/router';
import { institutionAuthGuard, signedOutInstitutionGuard } from './institution-auth/institution-auth.guard';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { Users } from './users/users';
import { Sales } from './sales/sales';

const portalRoutes: Routes = [
  { path: '', component: Dashboard },
  { path: 'account', loadComponent: () => import('./components/pages/account/account').then(module => module.Account) },
  { path: 'courses', loadComponent: () => import('./components/pages/courses/courses').then(module => module.Courses) },
  { path: 'marketing/coupons', loadComponent: () => import('./components/pages/coupons/coupons').then(module => module.Coupons) },
  { path: 'reports/users', component: Users },
  { path: 'reports/sales', component: Sales },
];

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [signedOutInstitutionGuard],
    loadComponent: () => import('./institution-auth/institution-login')
      .then(module => module.InstitutionLogin),
  },
  { path: '', canActivateChild: [institutionAuthGuard], children: portalRoutes },
];
