import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Employee, EmployeeCreate } from './employee.model';
import { EmployeeService } from './employee.service';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(EmployeeService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('gets employees from the API', () => {
    const employees: Employee[] = [
      {
        id: 1,
        firstName: 'Alex',
        lastName: 'Morgan',
        email: 'alex.morgan@example.com',
        department: 'Engineering',
        jobTitle: 'Developer',
        hireDate: '2024-01-15',
        salary: 85000,
      },
    ];
    let response: Employee[] | undefined;

    service.getEmployees().subscribe((result) => (response = result));

    const request = httpTestingController.expectOne(
      'http://localhost:5192/api/employees',
    );
    expect(request.request.method).toBe('GET');
    request.flush(employees);

    expect(response).toEqual(employees);
  });

  it('posts a new employee to the API', () => {
    const employee: EmployeeCreate = {
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'alex.morgan@example.com',
      department: 'Engineering',
      jobTitle: 'Developer',
      hireDate: '2024-01-15',
      salary: 85000,
    };
    const createdEmployee: Employee = { ...employee, id: 1 };
    let response: Employee | undefined;

    service.createEmployee(employee).subscribe((result) => (response = result));

    const request = httpTestingController.expectOne(
      'http://localhost:5192/api/employees',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(employee);
    request.flush(createdEmployee, { status: 201, statusText: 'Created' });

    expect(response).toEqual(createdEmployee);
  });
});
