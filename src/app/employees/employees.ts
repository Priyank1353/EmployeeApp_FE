import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { Employee, EmployeeCreate } from './employee.model';
import { EmployeeService } from './employee.service';
import { signal } from '@angular/core';

interface EmployeeDraft extends Omit<EmployeeCreate, 'salary'> {
  salary: number | null;
}

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule],
  selector: 'app-employees',
  styleUrl: './employees.css',
  templateUrl: './employees.html',
})
export class Employees implements OnInit {
  private readonly employeeService = inject(EmployeeService);

  protected employees = signal<Employee[]>([]);
  protected employeeDraft = this.createEmptyDraft();
  protected isLoading = false;
  protected isSaving = false;
  protected errorMessage = '';
  protected statusMessage = '';

  ngOnInit(): void {
    this.loadEmployees();
  }

  protected loadEmployees(): void {
  this.isLoading = true;
  this.errorMessage = '';

  this.employeeService
    .getEmployees()
    .pipe(finalize(() => (this.isLoading = false)))
    .subscribe({
      next: (employees) => {
  console.log('API employees:', employees);
  console.log('Before assignment:', this.employees.length);

  this.employees.set(employees);

  console.log('After assignment:', this.employees.length);
},
      error: (error: HttpErrorResponse) => {  
        console.error('API Error:', error);
        this.errorMessage = this.getErrorMessage(error);
      },
    });
}

  protected createEmployee(form: NgForm): void {
    const salary = this.employeeDraft.salary;
    if (form.invalid || salary === null || this.isSaving) {
      return;
    }

    const employee: EmployeeCreate = {
      ...this.employeeDraft,
      salary,
    };

    this.isSaving = true;
    this.errorMessage = '';
    this.statusMessage = '';

    this.employeeService
      .createEmployee(employee)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: (createdEmployee) => {
          this.employees.update((employees) => [createdEmployee, ...employees]);
          this.employeeDraft = this.createEmptyDraft();
          form.resetForm(this.employeeDraft);
          this.statusMessage = 'Employee created successfully.';
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = this.getErrorMessage(error);
        },
      });
  }

  private createEmptyDraft(): EmployeeDraft {
    const today = new Date();
    const hireDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    return {
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      jobTitle: '',
      hireDate,
      salary: null,
    };
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Could not reach the API. Make sure the backend is running at http://localhost:5192.';
    }

    if (error.status === 400) {
      return 'The employee details are invalid. Check the fields and try again.';
    }

    if (error.status === 409) {
      return 'An employee with this email address already exists.';
    }

    return `The API request failed (HTTP ${error.status}). Please try again.`;
  }
}
