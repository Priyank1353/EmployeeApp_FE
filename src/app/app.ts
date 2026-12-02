import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';
import { Employees } from './employees/employees';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly authService = inject(AuthService);
  protected isEmployeePage = false;
  private readonly router = inject(Router);

  protected signOut(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  protected onRouteActivated(component: unknown): void {
    this.isEmployeePage = component instanceof Employees;
  }

  protected onRouteDeactivated(): void {
    this.isEmployeePage = false;
  }
}
