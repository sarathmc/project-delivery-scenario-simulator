import { afterNextRender, Component, ElementRef, EventEmitter, inject, Injector, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { SCENARIO_PRESETS, ScenarioInputs, ScenarioPresetId, ValidationIssue } from '../../domain/models/scenario.model';

@Component({
  selector: 'app-scenario-controls',
  standalone: true,
  templateUrl: './scenario-controls.component.html',
  styleUrl: './scenario-controls.component.scss',
})
export class ScenarioControlsComponent implements OnChanges {
  private readonly injector = inject(Injector);
  @ViewChild('startDate') private startDateInput?: ElementRef<HTMLInputElement>;

  @Input({ required: true }) inputs!: ScenarioInputs;
  @Input() issues: readonly ValidationIssue[] = [];
  @Input() selectedPresetId: ScenarioPresetId | null = null;
  @Output() inputsChange = new EventEmitter<Partial<ScenarioInputs>>();
  @Output() reset = new EventEmitter<void>();
  @Output() presetChange = new EventEmitter<ScenarioPresetId | null>();

  private dateDraft: string | null = null;

  readonly presets = SCENARIO_PRESETS;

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

  get startDateIssue(): ValidationIssue | undefined {
    return this.issues.find((issue) => issue.field === 'startDate');
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['inputs']) {
      this.dateDraft = null;
    } else if (changes['issues'] && this.startDateIssue) {
      this.dateDraft = this.inputs.startDate;
    }
  }

  updatePreset(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.presetChange.emit(value ? value as ScenarioPresetId : null);
  }

  updateStartDate(event: Event): void {
    this.dateDraft = (event.target as HTMLInputElement).value;
    this.inputsChange.emit({ startDate: this.dateDraft });
    afterNextRender({
      write: () => {
        if (!this.startDateIssue) return;
        this.dateDraft = this.inputs.startDate;
        this.startDateInput!.nativeElement.value = this.dateDraft;
      },
    }, { injector: this.injector });
  }

  get displayedStartDate(): string {
    return this.startDateIssue ? this.inputs.startDate : this.dateDraft ?? this.inputs.startDate;
  }

  get selectedPresetDescription(): string {
    return this.presets.find((preset) => preset.id === this.selectedPresetId)?.description ?? 'Choose a documented starting plan or adjust the inputs below.';
  }
}
