import { computed, inject, Injectable, signal } from '@angular/core';
import { calculateDeliveryForecast, CompletionDateOutOfRangeError, differenceInCalendarDays } from '../domain/calculators/delivery.calculator';
import {
  DEFAULT_SCENARIO_INPUTS,
  ScenarioComparisonRow,
  ScenarioInputs,
  ScenarioPresetId,
  ScenarioSnapshot,
  ValidationIssue,
  SCENARIO_PRESETS,
} from '../domain/models/scenario.model';
import { validateScenarioInputs } from '../domain/validators/scenario.validator';
import { ExportService } from '../data-access/export.service';
import { ScenarioRepository } from '../data-access/scenario.repository';

@Injectable()
export class ScenarioStore {
  private readonly repository = inject(ScenarioRepository);
  private readonly exporter = inject(ExportService);
  private readonly inputsState = signal<ScenarioInputs>(this.repository.loadCurrent() ?? { ...DEFAULT_SCENARIO_INPUTS });
  private readonly scenariosState = signal<ScenarioSnapshot[]>(this.repository.loadScenarios());
  private readonly selectedScenarioIds = signal<string[]>([]);
  private readonly storageErrorState = signal<string | null>(
    this.repository.isAvailable()
      ? this.repository.restoreWarning
      : 'Browser storage is unavailable. Changes will not persist after closing this page.',
  );
  private readonly inputIssuesState = signal<ValidationIssue[]>([]);
  private readonly announcementState = signal({ id: 0, message: '' });
  private readonly selectedPresetState = signal<ScenarioPresetId | null>(
    findMatchingPresetId(this.inputsState()),
  );
  readonly inputs = this.inputsState.asReadonly();
  readonly scenarios = this.scenariosState.asReadonly();
  readonly selectedIds = this.selectedScenarioIds.asReadonly();
  readonly storageError = this.storageErrorState.asReadonly();
  readonly inputIssues = this.inputIssuesState.asReadonly();
  readonly announcement = this.announcementState.asReadonly();
  readonly statusMessage = computed(() => this.announcementState().message);
  readonly selectedPresetId = this.selectedPresetState.asReadonly();
  readonly baselineForecast = calculateDeliveryForecast(DEFAULT_SCENARIO_INPUTS);
  readonly forecast = computed(() => calculateDeliveryForecast(this.inputsState()));
  readonly projectedDelayCalendarDays = computed(() =>
    differenceInCalendarDays(this.forecast().estimatedCompletionDate, this.baselineForecast.estimatedCompletionDate),
  );
  readonly comparisonRows = computed<ScenarioComparisonRow[]>(() =>
    this.scenariosState()
      .filter((scenario) => this.selectedScenarioIds().includes(scenario.id))
      .map((scenario) => {
        const forecast = calculateDeliveryForecast(scenario.inputs);
        return {
          id: scenario.id,
          name: scenario.name,
          estimatedCompletionDate: forecast.estimatedCompletionDate,
          adjustedWorkload: forecast.adjustedWorkload,
          estimatedSprints: forecast.estimatedSprints,
          projectedDelayCalendarDays: differenceInCalendarDays(
            forecast.estimatedCompletionDate,
            this.baselineForecast.estimatedCompletionDate,
          ),
          capacityUtilizationPercent: forecast.capacityUtilizationPercent,
        };
      }),
  );

  updateInputs(patch: Partial<ScenarioInputs>): boolean {
    const next = { ...this.inputsState(), ...patch };
    const issues = validateScenarioInputs(next);
    if (issues.length === 0) {
      try {
        calculateDeliveryForecast(next);
      } catch (error) {
        if (error instanceof CompletionDateOutOfRangeError) {
          issues.push({ field: 'startDate', message: 'Choose a start date early enough for the forecast to complete by December 31, 9999.' });
        } else {
          throw error;
        }
      }
    }
    this.inputIssuesState.set(issues);
    this.announce('');
    if (issues.length > 0) return false;
    this.inputsState.set(next);
    this.selectedPresetState.set(findMatchingPresetId(next));
    this.persistCurrent(next);
    return true;
  }

  applyPreset(id: ScenarioPresetId | null): boolean {
    if (id === null) {
      this.selectedPresetState.set(null);
      this.announce('Custom plan selected. Current inputs preserved.');
      return true;
    }
    const preset = SCENARIO_PRESETS.find((item) => item.id === id);
    if (!preset || !this.updateInputs({ ...preset.inputs })) return false;
    this.selectedPresetState.set(preset.id);
    this.announce(`${preset.name} preset selected. Forecast updated.`);
    return true;
  }

  reset(): void {
    this.inputIssuesState.set([]);
    this.inputsState.set({ ...DEFAULT_SCENARIO_INPUTS });
    this.selectedPresetState.set('original-plan');
    this.persistCurrent(this.inputsState());
    this.announce('Original Plan restored. Forecast returned to the documented baseline.');
  }

  saveScenario(name: string): void {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const now = new Date().toISOString();
    const snapshot: ScenarioSnapshot = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: trimmedName,
      inputs: { ...this.inputsState() },
      createdAt: now,
      updatedAt: now,
    };
    const persisted = this.persistScenarios([snapshot, ...this.scenariosState()]);
    this.announce(persisted ? `${trimmedName} saved.` : `${trimmedName} saved for this session, but could not be stored.`);
  }

  renameScenario(id: string, name: string): void {
    const trimmedName = name.trim();
    if (!trimmedName || !this.scenariosState().some((scenario) => scenario.id === id)) return;
    const persisted = this.persistScenarios(this.scenariosState().map((scenario) =>
      scenario.id === id ? { ...scenario, name: trimmedName, updatedAt: new Date().toISOString() } : scenario,
    ));
    this.announce(persisted ? `${trimmedName} renamed.` : `${trimmedName} renamed for this session, but could not be stored.`);
  }

  deleteScenario(id: string): void {
    const scenario = this.scenariosState().find((item) => item.id === id);
    if (!scenario) return;
    const persisted = this.persistScenarios(this.scenariosState().filter((item) => item.id !== id));
    this.selectedScenarioIds.update((ids) => ids.filter((selectedId) => selectedId !== id));
    this.announce(persisted ? `${scenario.name} deleted.` : `${scenario.name} deleted for this session, but could not be stored.`);
  }

  selectScenario(id: string, selected: boolean): void {
    const current = this.selectedScenarioIds();
    if (selected === current.includes(id) || (selected && current.length >= 4)) return;
    this.selectedScenarioIds.set(selected ? [...current, id] : current.filter((selectedId) => selectedId !== id));
    const count = this.selectedScenarioIds().length;
    this.announce(count === 0 ? 'No scenarios selected for comparison.' : `${count} scenario${count === 1 ? '' : 's'} selected for comparison.`);
  }

  applyScenario(id: string): void {
    const scenario = this.scenariosState().find((item) => item.id === id);
    if (scenario && this.updateInputs(scenario.inputs)) this.announce(`${scenario.name} loaded. Forecast updated.`);
  }

  exportCurrentScenario(): void {
    this.exporter.exportJson(this.inputsState());
    this.announce('Current scenario JSON export started.');
  }

  exportComparison(): void {
    this.exporter.exportComparisonCsv(this.comparisonRows());
    this.announce('Scenario comparison CSV export started.');
  }

  private persistCurrent(inputs: ScenarioInputs): boolean {
    const saved = this.repository.saveCurrent(inputs);
    this.setStorageStatus(saved);
    return saved;
  }

  private persistScenarios(scenarios: ScenarioSnapshot[]): boolean {
    this.scenariosState.set(scenarios);
    const saved = this.repository.saveScenarios(scenarios);
    this.setStorageStatus(saved);
    return saved;
  }

  private setStorageStatus(saved: boolean): void {
    this.storageErrorState.set(saved ? null : 'Browser storage is unavailable or full. Changes remain active until you leave this page.');
  }

  private announce(message: string): void {
    this.announcementState.update((announcement) => ({ id: announcement.id + 1, message }));
  }
}

function findMatchingPresetId(inputs: ScenarioInputs): ScenarioPresetId | null {
  const fields = Object.keys(DEFAULT_SCENARIO_INPUTS) as (keyof ScenarioInputs)[];
  return SCENARIO_PRESETS.find((preset) => fields.every((field) => inputs[field] === preset.inputs[field]))?.id ?? null;
}
