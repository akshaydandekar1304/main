import { Routes } from '@angular/router';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { Users } from './components/pages/users/users';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'reports/users', component: Users },
];
