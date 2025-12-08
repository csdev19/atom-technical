import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, of, map } from 'rxjs';
import { User } from '../models/user.model';
import { HttpService } from './http.service';

interface AuthResponse {
  user: User;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpService);
  private currentUserSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();

  constructor() {
    // Load token from localStorage on service initialization
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('auth_user');
    
    if (savedToken && savedUser) {
      this.tokenSignal.set(savedToken);
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSignal.set(user);
      } catch (e) {
        // Invalid stored user, clear it
        this.clearAuth();
      }
    }
  }

  login(email: string): Observable<User> {
    return this.http.post<AuthResponse>('auth/login', { email }).pipe(
      tap(response => {
        this.setAuth(response.user, response.token);
      }),
      map(response => response.user)
    );
  }

  signup(email: string): Observable<User> {
    return this.http.post<AuthResponse>('auth/signup', { email }).pipe(
      tap(response => {
        this.setAuth(response.user, response.token);
      }),
      map(response => response.user)
    );
  }

  createUser(email: string): Observable<User> {
    // Alias for signup to maintain backward compatibility
    return this.signup(email);
  }

  logout(): Observable<void> {
    const token = this.tokenSignal();
    if (token) {
      return this.http.post<void>('auth/logout', { token }).pipe(
        tap(() => {
          this.clearAuth();
        })
      );
    }
    this.clearAuth();
    return of(undefined);
  }

  getCurrentUser(): Observable<User | null> {
    return of(this.currentUserSignal());
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  isAuthenticated(): boolean {
    return !!this.currentUserSignal() && !!this.tokenSignal();
  }

  private setAuth(user: User, token: string): void {
    this.currentUserSignal.set(user);
    this.tokenSignal.set(token);
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  private clearAuth(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }
}

