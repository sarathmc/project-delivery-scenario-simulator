import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ScenarioInputs } from '../../domain/models/scenario.model';

@Component({
  selector: 'app-scenario-controls',
  standalone: true,
  templateUrl: './scenario-controls.component.html',
  styleUrl: './scenario-controls.component.scss',
})
export class ScenarioControlsComponent {
  @Input({ required: true }) inputs!: ScenarioInputs;
  @Output() inputsChange = new EventEmitter<Partial<ScenarioInputs>>();
  @Output() reset = new EventEmitter<void>();

  updateNumber(field: 'teamSize' | 'sprintVelocity' | 'remainingWorkload' | 'blockerDays', event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.inputsChange.emit({ [field]: value });
  }

  updateScope(event: Event): void {
    this.inputsChange.emit({ scopeIncreaseFraction: Number((event.target as HTMLInputElement).value) / 100 });
  }

  updateSprintDuration(event: Event): void {
    this.inputsChange.emit({ sprintDurationWeeks: Number((event.target as HTMLSelectElement).value) as 1 | 2 | 3 });
  }

  updateOvertime(event: Event): void {
    this.inputsChange.emit({ overtimeEnabled: (event.target as HTMLInputElement).checked });
  }

  updateStartDate(event: Event): void {
    this.inputsChange.emit({ startDate: (event.target as HTMLInputElement).value });
  }
}