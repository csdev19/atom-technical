import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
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
    MatTabsModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  authMode = signal<AuthMode>('login');
  
  authForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isLoading = signal(false);
  errorMessage = signal('');

  isLoginMode = computed(() => this.authMode() === 'login');
  selectedTabIndex = computed(() => this.authMode() === 'login' ? 0 : 1);
  submitButtonText = computed(() => this.isLoginMode() ? 'Login' : 'Sign Up');
  titleText = computed(() => this.isLoginMode() ? 'Welcome Back' : 'Create Account');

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
        
        const errorMessage = err?.message || err?.error?.message || '';
        
        if (errorMessage.includes('User not found') && this.isLoginMode()) {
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
            ? 'Login failed. Please check your credentials and try again.'
            : 'Sign up failed. Please try again.';
          this.errorMessage.set(errorMsg);
        }
        return of(null);
      })
    ).subscribe();
  }
}
