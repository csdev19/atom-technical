import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../models/task.model';
import { HttpService } from './http.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpService);

  getTasks(userId: string): Observable<Task[]> {
    return this.http.get<Task[]>(`tasks?userId=${userId}`);
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    return this.http.post<Task>('tasks', task);
  }

  updateTask(id: string, task: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`tasks/${id}`, task);
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`tasks/${id}`);
  }

  toggleTaskComplete(id: string, completed: boolean): Observable<Task> {
    return this.updateTask(id, { completed });
  }
}

