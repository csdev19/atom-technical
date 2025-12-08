import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-message',
  templateUrl: './error-message.component.html',
  styleUrl: './error-message.component.scss',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorMessageComponent {
  message = input.required<string>();
}

