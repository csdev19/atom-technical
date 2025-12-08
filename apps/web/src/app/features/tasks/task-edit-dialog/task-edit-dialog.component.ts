import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Task } from '@core/models/task.model';

@Component({
  selector: 'app-task-edit-dialog',
  templateUrl: './task-edit-dialog.component.html',
  styleUrl: './task-edit-dialog.component.scss',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskEditDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<TaskEditDialogComponent>);
  protected readonly data = inject<Task>(MAT_DIALOG_DATA);

  editForm = this.fb.group({
    title: [this.data.title, [Validators.required]],
    description: [this.data.description]
  });

  onSave() {
    if (this.editForm.invalid) return;

    this.dialogRef.close({
      ...this.data,
      title: this.editForm.value.title!,
      description: this.editForm.value.description || ''
    });
  }
}
