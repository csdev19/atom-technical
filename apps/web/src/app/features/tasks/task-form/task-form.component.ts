import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Task } from '@core/models/task.model';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss',
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskFormComponent {
  private fb = inject(FormBuilder);
  create = output<Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'completed'>>();

  taskForm = this.fb.group({
    title: ['', [Validators.required]],
    description: ['']
  });

  onSubmit() {
    if (this.taskForm.invalid) return;

    this.create.emit({
      title: this.taskForm.value.title!,
      description: this.taskForm.value.description || ''
    });

    this.taskForm.reset();
  }
}

