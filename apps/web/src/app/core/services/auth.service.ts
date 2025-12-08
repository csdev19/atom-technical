import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, of, map, from, switchMap, catchError, firstValueFrom } from 'rxjs';
import { User } from '../models/user.model';
import { HttpService } from './http.service';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { environment } from '../../../environments/environment';

interface AuthResponse {
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpService);
  private currentUserSignal = signal<User | null>(null);
  private authReadyPromise: Promise<void> | null = null;
  
  private app = initializeApp(environment.firebase);
  private auth = getAuth(this.app);

  readonly currentUser = this.currentUserSignal.asReadonly();

  constructor() {
    // Initialize auth ready promise - waits for Firebase Auth to restore session
    this.authReadyPromise = new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(this.auth, (firebaseUser) => {
        unsubscribe(); // Only wait for the first state change (initialization)
        resolve();
      });
    });

    // Load user from localStorage on service initialization
    const savedUser = localStorage.getItem('auth_user');
    
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSignal.set(user);
      } catch (e) {
        this.clearAuth();
      }
    }

    // Listen to Firebase Auth state changes to sync with our user signal
    onAuthStateChanged(this.auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Firebase Auth session exists - sync user from backend
        try {
          // Get user info from backend to ensure Firestore is synced
          const userResponse = await firstValueFrom(this.http.get<User>('auth/me'));
          if (userResponse) {
            this.setAuth(userResponse);
          } else {
            // Create user object from Firebase user
            const user: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              createdAt: new Date()
            };
            this.setAuth(user);
          }
        } catch (error) {
          // If backend call fails, use Firebase user data
          const user: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            createdAt: new Date()
          };
          this.setAuth(user);
        }
      } else {
        // Firebase Auth session lost - clear our user
        this.clearAuth();
      }
    });
  }

  login(email: string, password: string): Observable<User> {
    // First verify user exists on backend, then sign in with Firebase Client SDK
    return this.http.post<AuthResponse>('auth/login', { email, password }).pipe(
      switchMap(async (response) => {
        // Backend verified user exists, now sign in with Firebase Client SDK
        // This handles password verification
        try {
          const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
          
          // Sync with backend to get full user data
          try {
            const userResponse = await firstValueFrom(this.http.get<User>('auth/me'));
            if (userResponse) {
              this.setAuth(userResponse);
              return userResponse;
            }
          } catch (error) {
            console.warn('Backend sync failed, using response data');
          }
          
          // Use response from backend
          this.setAuth(response.user);
          return response.user;
        } catch (firebaseError: any) {
          // Firebase password verification failed
          if (firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/invalid-credential') {
            throw new Error('Invalid password');
          } else if (firebaseError.code === 'auth/user-not-found') {
            throw new Error('User not found');
          }
          throw firebaseError;
        }
      }),
      catchError((error: any) => {
        // Handle backend errors
        if (error.message?.includes('User not found')) {
          throw new Error('User not found');
        }
        throw error;
      })
    );
  }

  signup(email: string, password: string): Observable<User> {
    // Backend creates user with password, then frontend signs in with Firebase Client SDK
    return this.http.post<AuthResponse>('auth/signup', { email, password }).pipe(
      switchMap(async (response) => {
        // Backend created user, now sign in with Firebase Client SDK to get ID token
        try {
          const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
          
          // Use response from backend
          this.setAuth(response.user);
          return response.user;
        } catch (firebaseError: any) {
          // This shouldn't happen if backend created user correctly
          console.error('Firebase sign in failed after backend signup:', firebaseError);
          throw new Error('Failed to sign in after account creation');
        }
      }),
      catchError((error: any) => {
        // Handle backend errors
        if (error.message?.includes('User already exists') || error.status === 409) {
          throw new Error('User already exists');
        }
        throw error;
      })
    );
  }

  createUser(email: string, password: string): Observable<User> {
    return this.signup(email, password);
  }

  logout(): Observable<void> {
    return from(signOut(this.auth)).pipe(
      switchMap(() => {
        return this.http.post<void>('auth/logout', {});
      }),
      catchError(() => of(undefined)),
      tap(() => {
        this.clearAuth();
      })
    );
  }

  getCurrentUser(): Observable<User | null> {
    return of(this.currentUserSignal());
  }

  async getToken(): Promise<string | null> {
    try {
      // Wait for Firebase Auth to be ready (handles page refresh)
      if (this.authReadyPromise) {
        await this.authReadyPromise;
      }
      
      // Check if Firebase Auth has a current user
      if (this.auth.currentUser) {
        try {
          // Get token (Firebase will refresh if needed)
          return await this.auth.currentUser.getIdToken();
        } catch (error) {
          console.error('Error getting token:', error);
          return null;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error in getToken:', error);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.currentUserSignal();
  }

  private setAuth(user: User): void {
    this.currentUserSignal.set(user);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  private clearAuth(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('auth_user');
  }
}
