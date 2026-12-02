import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { Employees } from './employees/employees';
import { Login } from './login/login';
import { Signup } from './signup/signup';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'employees', component: Employees, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' },
];
