import { inject, Injectable } from '@angular/core';
import { ScenarioInputs, ScenarioPresetId } from '../domain/models/scenario.model';
import { ScenarioStore } from './scenario.store';

@Injectable()
export class ScenarioFacade {
  private readonly store = inject(ScenarioStore);
  readonly inputs = this.store.inputs;
  readonly forecast = this.store.forecast;
  readonly baselineForecast = this.store.baselineForecast;
  readonly projectedDelayCalendarDays = this.store.projectedDelayCalendarDays;
  readonly scenarios = this.store.scenarios;
  readonly selectedIds = this.store.selectedIds;
  readonly comparisonRows = this.store.comparisonRows;
  readonly storageError = this.store.storageError;
  readonly inputIssues = this.store.inputIssues;
  readonly announcement = this.store.announcement;
  readonly statusMessage = this.store.statusMessage;
  readonly selectedPresetId = this.store.selectedPresetId;

  updateInputs(patch: Partial<ScenarioInputs>): boolean { return this.store.updateInputs(patch); }
  reset(): void {
    this.store.reset();
  }

  saveScenario(name: string): void { this.store.saveScenario(name); }
  renameScenario(id: string, name: string): void { this.store.renameScenario(id, name); }
  deleteScenario(id: string): void { this.store.deleteScenario(id); }
  selectScenario(id: string, selected: boolean): void { this.store.selectScenario(id, selected); }
  applyScenario(id: string): void { this.store.applyScenario(id); }
  exportCurrentScenario(): void { this.store.exportCurrentScenario(); }
  exportComparison(): void { this.store.exportComparison(); }
  applyPreset(id: ScenarioPresetId | null): boolean { return this.store.applyPreset(id); }
}
