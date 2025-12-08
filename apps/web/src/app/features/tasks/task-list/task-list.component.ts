import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { TaskService } from '@core/services/task.service';
import { AuthService } from '@core/services/auth.service';
import { Task } from '@core/models/task.model';
import { TaskItemComponent } from '../task-item/task-item.component';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskEditDialogComponent } from '../task-edit-dialog/task-edit-dialog.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '@shared/components/error-message/error-message.component';
import { catchError, filter, of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
  imports: [
    MatToolbarModule, 
    MatButtonModule, 
    MatIconModule, 
    MatDialogModule,
    TaskItemComponent, 
    TaskFormComponent,
    LoadingSpinnerComponent,
    ErrorMessageComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  tasks = signal<Task[]>([]);
  isLoading = signal(false);
  error = signal('');
  currentUser = this.authService.currentUser;

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    const user = this.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading.set(true);
    this.taskService.getTasks(user.id).pipe(
      tap(tasks => {
        // Sort by createdAt desc
        this.tasks.set(tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        this.isLoading.set(false);
      }),
      catchError(err => {
        this.error.set('Failed to load tasks');
        this.isLoading.set(false);
        return of([]);
      })
    ).subscribe();
  }

  onCreateTask(taskData: {title: string, description: string}) {
    const user = this.currentUser();
    if (!user) return;

    this.taskService.createTask({
      ...taskData,
      userId: user.id,
      completed: false
    }).pipe(
      tap(newTask => {
        this.tasks.update(tasks => [newTask, ...tasks]);
      }),
      catchError(err => {
        // Handle error
        return of(null);
      })
    ).subscribe();
  }

  onToggleTask(task: Task) {
    this.taskService.toggleTaskComplete(task.id, !task.completed).pipe(
      tap(updatedTask => {
        this.tasks.update(tasks => 
          tasks.map(t => t.id === updatedTask.id ? updatedTask : t)
        );
      })
    ).subscribe();
  }

  onDeleteTask(id: string) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    this.taskService.deleteTask(id).pipe(
      tap(() => {
        this.tasks.update(tasks => tasks.filter(t => t.id !== id));
      })
    ).subscribe();
  }

  onEditTask(task: Task) {
    const dialogRef = this.dialog.open(TaskEditDialogComponent, {
      data: task,
      width: '500px'
    });

    dialogRef.afterClosed().pipe(
      filter(result => !!result),
      switchMap(result => this.taskService.updateTask(result.id, result)),
      tap(updatedTask => {
        this.tasks.update(tasks => 
          tasks.map(t => t.id === updatedTask.id ? updatedTask : t)
        );
      })
    ).subscribe();
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if logout fails on server, clear local state and redirect
        this.router.navigate(['/login']);
      }
    });
  }
}

