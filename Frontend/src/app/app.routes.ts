import { Routes } from '@angular/router';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { Users } from './components/pages/users/users';
import { Sales } from './components/pages/sales/sales';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'account', loadComponent: () => import('./components/pages/account/account').then(module => module.Account) },
  { path: 'courses', loadComponent: () => import('./components/pages/courses/courses').then(module => module.Courses) },
  { path: 'marketing/coupons', loadComponent: () => import('./components/pages/coupons/coupons').then(module => module.Coupons) },
  { path: 'reports/users', component: Users },
  { path: 'reports/sales', component: Sales },
];
