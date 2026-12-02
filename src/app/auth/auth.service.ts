import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { LoginRequest, RegisterRequest, TokenResponse } from './auth.models';

export const API_BASE_URL = 'http://localhost:5192/api';
const ACCESS_TOKEN_KEY = 'employee-portal.access-token';
const EXPIRES_AT_KEY = 'employee-portal.expires-at';
const EMAIL_KEY = 'employee-portal.email';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly session = signal<TokenResponse | null>(this.readSession());

  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  }

  get accessToken(): string | null {
    return this.getCurrentSession()?.accessToken ?? null;
  }

  login(request: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${API_BASE_URL}/auth/login`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  register(request: RegisterRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${API_BASE_URL}/auth/register`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    this.clearStoredSession();
    this.session.set(null);
  }

  private saveSession(response: TokenResponse): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
      sessionStorage.setItem(EXPIRES_AT_KEY, response.expiresAtUtc);
      sessionStorage.setItem(EMAIL_KEY, response.email);
    }

    this.session.set(response);
  }

  private readSession(): TokenResponse | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    const expiresAtUtc = sessionStorage.getItem(EXPIRES_AT_KEY);
    const email = sessionStorage.getItem(EMAIL_KEY);
    const expiresAt = expiresAtUtc ? Date.parse(expiresAtUtc) : Number.NaN;
    if (
      !accessToken ||
      !expiresAtUtc ||
      !email ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      this.clearStoredSession();
      return null;
    }

    return { accessToken, expiresAtUtc, email, roles: [] };
  }

  private clearStoredSession(): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(EXPIRES_AT_KEY);
      sessionStorage.removeItem(EMAIL_KEY);
    }
  }

  private getCurrentSession(): TokenResponse | null {
    const currentSession = this.session();
    if (!currentSession) {
      return null;
    }

    const expiresAt = Date.parse(currentSession.expiresAtUtc);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      this.logout();
      return null;
    }

    return currentSession;
  }
}
