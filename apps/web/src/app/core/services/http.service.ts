import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timeout } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private http = inject(HttpClient);
  private apiBaseUrl = environment.apiBaseUrl;
  // Derive apiUrl from apiBaseUrl by appending /api
  private apiUrl = `${this.apiBaseUrl}/api`;
  // Timeout for requests (30 seconds)
  private readonly REQUEST_TIMEOUT = 30000;

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}/${url}`, {
      // Add timeout to prevent hanging requests
    }).pipe(
      timeout(this.REQUEST_TIMEOUT),
      catchError(this.handleError)
    );
  }

  /**
   * Health check endpoint - uses base URL (not /api prefix)
   */
  healthCheck(): Observable<{ status: string; timestamp: string }> {
    return this.http.get<{ status: string; timestamp: string }>(`${this.apiBaseUrl}/health`, {
      // Shorter timeout for health checks (10 seconds)
    }).pipe(
      timeout(10000),
      catchError(this.handleError)
    );
  }

  /**
   * Get API information including server version
   */
  getApiInfo(): Observable<{ version: string; name: string; environment: string; timestamp: string; endpoints: any }> {
    return this.http.get<{ version: string; name: string; environment: string; timestamp: string; endpoints: any }>('info').pipe(
      timeout(10000),
      catchError(this.handleError)
    );
  }

  post<T>(url: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${url}`, body).pipe(
      timeout(this.REQUEST_TIMEOUT),
      catchError(this.handleError)
    );
  }

  put<T>(url: string, body: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${url}`, body).pipe(
      timeout(this.REQUEST_TIMEOUT),
      catchError(this.handleError)
    );
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${url}`).pipe(
      timeout(this.REQUEST_TIMEOUT),
      catchError(this.handleError)
    );
  }

  private handleError(error: any) {
    let errorMessage = 'An unknown error occurred!';
    
    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
      errorMessage = 'Request timeout - The server took too long to respond';
      console.error('Request timeout:', error);
      return throwError(() => ({ ...error, message: errorMessage, timeout: true }));
    }
    
    if (error instanceof HttpErrorResponse) {
      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Error: ${error.error.message}`;
      } else {
        // Server-side error
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    } else {
      errorMessage = error.message || 'Network error occurred';
    }
    
    console.error('HTTP Error:', errorMessage, error);
    // Preserve the HttpErrorResponse so status codes can be accessed
    return throwError(() => error);
  }
}

