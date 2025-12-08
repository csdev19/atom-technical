import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '@core/services/auth.service';
import { UserDialogComponent } from '../user-dialog/user-dialog.component';
import { catchError, of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  imports: [
    ReactiveFormsModule, 
    MatCardModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule,
    MatDialogModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit() {
    if (this.loginForm.invalid) return;

    const email = this.loginForm.value.email!;
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login(email).pipe(
      tap(() => {
        this.isLoading.set(false);
        this.router.navigate(['/tasks']);
      }),
      catchError(err => {
        this.isLoading.set(false);
        // Assuming 404 means user not found
        if (err.status === 404 || err.message?.includes('404')) {
           this.openCreateUserDialog(email);
        } else {
           this.errorMessage.set('Login failed. Please try again.');
        }
        return of(null);
      })
    ).subscribe();
  }

  openCreateUserDialog(email: string) {
    const dialogRef = this.dialog.open(UserDialogComponent);

    dialogRef.afterClosed().pipe(
      switchMap(result => {
        if (result) {
          this.isLoading.set(true);
          return this.authService.signup(email);
        }
        return of(null);
      }),
      tap(user => {
        this.isLoading.set(false);
        if (user) {
          this.router.navigate(['/tasks']);
        }
      }),
      catchError(err => {
         this.isLoading.set(false);
         this.errorMessage.set('Failed to create user.');
         return of(null);
      })
    ).subscribe();
  }
}
