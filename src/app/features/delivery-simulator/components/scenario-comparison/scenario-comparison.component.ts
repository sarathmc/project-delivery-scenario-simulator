import { afterNextRender, Component, ElementRef, EventEmitter, inject, Injector, Input, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { DateOnlyPipe } from '../date-only.pipe';
import { ScenarioComparisonRow, ScenarioSnapshot } from '../../domain/models/scenario.model';

@Component({
  selector: 'app-scenario-comparison',
  standalone: true,
  imports: [DatePipe, DecimalPipe, DateOnlyPipe],
  templateUrl: './scenario-comparison.component.html',
  styleUrl: './scenario-comparison.component.scss',
})
export class ScenarioComparisonComponent {
  private readonly injector = inject(Injector);
  @ViewChild('newScenarioNameInput') private newScenarioNameInput?: ElementRef<HTMLInputElement>;
  @ViewChildren('scenarioSelection', { read: ElementRef }) private scenarioSelectionControls!: QueryList<ElementRef<HTMLInputElement>>;

  @Input({ required: true }) scenarios: readonly ScenarioSnapshot[] = [];
  @Input({ required: true }) selectedIds: readonly string[] = [];
  @Input({ required: true }) rows: readonly ScenarioComparisonRow[] = [];
  @Input() storageError: string | null = null;
  @Output() saveScenario = new EventEmitter<string>();
  @Output() renameScenario = new EventEmitter<{ id: string; name: string }>();
  @Output() deleteScenario = new EventEmitter<string>();
  @Output() selectScenario = new EventEmitter<{ id: string; selected: boolean }>();
  @Output() applyScenario = new EventEmitter<string>();
  @Output() exportJson = new EventEmitter<void>();
  @Output() exportCsv = new EventEmitter<void>();

  newScenarioName = '';
  readonly editedNames: Record<string, string> = {};

  save(): void {
    this.saveScenario.emit(this.newScenarioName);
    this.newScenarioName = '';
  }

  updateNewName(event: Event): void {
    this.newScenarioName = (event.target as HTMLInputElement).value;
  }

  updateSelection(id: string, event: Event): void {
    this.selectScenario.emit({ id, selected: (event.target as HTMLInputElement).checked });
  }

  updateName(id: string, event: Event): void {
    this.editedNames[id] = (event.target as HTMLInputElement).value;
  }

  rename(id: string, currentName: string): void {
    this.renameScenario.emit({ id, name: this.editedNames[id] ?? currentName });
  }

  delete(id: string): void {
    const index = this.scenarios.findIndex((scenario) => scenario.id === id);
    if (index < 0) return;
    const nextId = index === this.scenarios.length - 1
      ? this.scenarios[index - 1]?.id ?? null
      : this.scenarios[index + 1]?.id ?? null;
    this.deleteScenario.emit(id);
    afterNextRender({
      write: () => {
        const nextControl = this.scenarioSelectionControls.toArray().find((control) =>
          control.nativeElement.dataset['scenarioId'] === nextId && !control.nativeElement.disabled,
        ) ?? this.scenarioSelectionControls.toArray().find((control) => !control.nativeElement.disabled);
        (nextControl?.nativeElement ?? this.newScenarioNameInput?.nativeElement)?.focus();
      },
    }, { injector: this.injector });
  }
}
