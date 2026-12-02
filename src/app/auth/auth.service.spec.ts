import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EmployeeService } from '../employees/employee.service';
import { appRoutes } from '../app.routes';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('AuthService', () => {
  let authService: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter(appRoutes),
      ],
    });

    authService = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.clear();
  });

  it('stores the login token and attaches it to employee API requests', () => {
    const expiresAtUtc = new Date(Date.now() + 60_000).toISOString();
    let authenticated = false;

    authService
      .login({ email: 'person@example.com', password: 'Strong-password-9' })
      .subscribe(() => (authenticated = authService.isAuthenticated()));

    const loginRequest = httpTestingController.expectOne('http://localhost:5192/api/auth/login');
    expect(loginRequest.request.method).toBe('POST');
    loginRequest.flush({
      accessToken: 'test-token',
      expiresAtUtc,
      email: 'person@example.com',
      roles: ['EmployeeViewer', 'EmployeeCreator'],
    });

    expect(authenticated).toBe(true);

    TestBed.inject(EmployeeService).getEmployees().subscribe();
    const employeeRequest = httpTestingController.expectOne('http://localhost:5192/api/employees');
    expect(employeeRequest.request.headers.get('Authorization')).toBe('Bearer test-token');
    employeeRequest.flush([]);
  });
});
