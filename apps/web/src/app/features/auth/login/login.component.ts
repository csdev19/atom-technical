import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
import { HttpService } from '@core/services/http.service';
import { catchError, of, tap } from 'rxjs';

type AuthMode = 'login' | 'signup';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule,
    MatTabsModule,
    MatIconModule,
    MatTooltipModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private httpService = inject(HttpService);

  authMode = signal<AuthMode>('login');
  
  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isLoading = signal(false);
  errorMessage = signal('');
  
  // Health check status
  healthCheckStatus = signal<'checking' | 'connected' | 'disconnected'>('checking');
  healthCheckMessage = signal('');
  healthCheckTimestamp = signal<string | null>(null);
  serverVersion = signal<string | null>(null);

  isLoginMode = computed(() => this.authMode() === 'login');
  selectedTabIndex = computed(() => this.authMode() === 'login' ? 0 : 1);
  submitButtonText = computed(() => this.isLoginMode() ? 'Login' : 'Sign Up');
  titleText = computed(() => this.isLoginMode() ? 'Welcome Back' : 'Create Account');

  ngOnInit() {
    this.checkHealth();
    this.loadServerVersion();
  }

  loadServerVersion() {
    this.httpService.getApiInfo()
      .pipe(
        tap((info) => {
          this.serverVersion.set(info.version);
        }),
        catchError((error) => {
          console.warn('Failed to load server version:', error);
          this.serverVersion.set(null);
          return of(null);
        })
      )
      .subscribe();
  }

  checkHealth() {
    this.healthCheckStatus.set('checking');
    this.healthCheckMessage.set('Checking backend connection...');
    
    this.httpService.healthCheck()
      .pipe(
        tap((response) => {
          this.healthCheckStatus.set('connected');
          this.healthCheckMessage.set(`✅ Backend connected - Status: ${response.status}`);
          this.healthCheckTimestamp.set(response.timestamp);
          console.log('Health check successful:', response);
        }),
        catchError((error) => {
          this.healthCheckStatus.set('disconnected');
          const errorMsg = error?.status 
            ? `❌ Backend connection failed (Status: ${error.status})`
            : '❌ Backend connection failed - Unable to reach server';
          this.healthCheckMessage.set(errorMsg);
          this.healthCheckTimestamp.set(null);
          console.error('Health check failed:', error);
          return of(null);
        })
      )
      .subscribe();
  }

  onTabChange(index: number) {
    const mode: AuthMode = index === 0 ? 'login' : 'signup';
    this.switchMode(mode);
  }

  switchMode(mode: AuthMode) {
    this.authMode.set(mode);
    this.errorMessage.set('');
    this.authForm.reset();
  }

  onSubmit() {
    if (this.authForm.invalid) return;

    const email = this.authForm.value.email!;
    const password = this.authForm.value.password!;
    this.isLoading.set(true);
    this.errorMessage.set('');

    const authAction = this.isLoginMode() 
      ? this.authService.login(email, password)
      : this.authService.signup(email, password);

    authAction.pipe(
      tap(() => {
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      }),
      catchError((err: any) => {
        this.isLoading.set(false);
        
        // Enhanced error logging for debugging
        console.error('Auth error details:', {
          status: err?.status,
          statusText: err?.statusText,
          message: err?.message,
          error: err?.error,
          url: err?.url
        });
        
        const errorMessage = err?.message || err?.error?.message || '';
        const status = err?.status;
        
        // Handle HTTP status codes
        if (status === 403) {
          this.errorMessage.set('Access forbidden. Please check backend configuration.');
        } else if (status === 401) {
          this.errorMessage.set('Unauthorized. Please check your credentials.');
        } else if (status === 404) {
          this.errorMessage.set('Endpoint not found. Please check backend URL configuration.');
        } else if (status === 0 || status === undefined) {
          this.errorMessage.set('Network error. Please check your connection and backend URL.');
        } else if (errorMessage.includes('User not found') && this.isLoginMode()) {
          this.errorMessage.set('User not found. Please sign up to create an account.');
        } else if (errorMessage.includes('User already exists') && !this.isLoginMode()) {
          this.errorMessage.set('User already exists. Please login instead.');
        } else if (errorMessage.includes('Invalid password')) {
          this.errorMessage.set('Invalid password. Please try again.');
        } else if (errorMessage.includes('Password is too weak')) {
          this.errorMessage.set('Password must be at least 6 characters.');
        } else if (errorMessage.includes('Invalid email')) {
          this.errorMessage.set('Invalid email address.');
        } else {
          const errorMsg = this.isLoginMode() 
            ? `Login failed (Status: ${status || 'Unknown'}). Please check your credentials and try again.`
            : `Sign up failed (Status: ${status || 'Unknown'}). Please try again.`;
          this.errorMessage.set(errorMsg);
        }
        return of(null);
      })
    ).subscribe();
  }
}
