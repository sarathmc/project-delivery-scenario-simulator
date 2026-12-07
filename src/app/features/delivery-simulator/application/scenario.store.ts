import { computed, inject, Injectable, signal } from '@angular/core';
import { calculateDeliveryForecast, differenceInCalendarDays } from '../domain/calculators/delivery.calculator';
import {
  DEFAULT_SCENARIO_INPUTS,
  ScenarioComparisonRow,
  ScenarioInputs,
  ScenarioSnapshot,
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
  readonly inputs = this.inputsState.asReadonly();
  readonly scenarios = this.scenariosState.asReadonly();
  readonly selectedIds = this.selectedScenarioIds.asReadonly();
  readonly storageError = this.storageErrorState.asReadonly();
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

  updateInputs(patch: Partial<ScenarioInputs>): void {
    const next = { ...this.inputsState(), ...patch };
    if (validateScenarioInputs(next).length > 0) return;
    this.inputsState.set(next);
    this.persistCurrent(next);
  }

  reset(): void {
    this.inputsState.set({ ...DEFAULT_SCENARIO_INPUTS });
    this.persistCurrent(this.inputsState());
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
    this.persistScenarios([snapshot, ...this.scenariosState()]);
  }

  renameScenario(id: string, name: string): void {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    this.persistScenarios(this.scenariosState().map((scenario) =>
      scenario.id === id ? { ...scenario, name: trimmedName, updatedAt: new Date().toISOString() } : scenario,
    ));
  }

  deleteScenario(id: string): void {
    this.persistScenarios(this.scenariosState().filter((scenario) => scenario.id !== id));
    this.selectedScenarioIds.update((ids) => ids.filter((selectedId) => selectedId !== id));
  }

  selectScenario(id: string, selected: boolean): void {
    this.selectedScenarioIds.update((ids) => {
      if (selected) return ids.includes(id) || ids.length >= 4 ? ids : [...ids, id];
      return ids.filter((selectedId) => selectedId !== id);
    });
  }

  applyScenario(id: string): void {
    const scenario = this.scenariosState().find((item) => item.id === id);
    if (scenario) this.updateInputs(scenario.inputs);
  }

  exportCurrentScenario(): void {
    this.exporter.exportJson(this.inputsState());
  }

  exportComparison(): void {
    this.exporter.exportComparisonCsv(this.comparisonRows());
  }

  private persistCurrent(inputs: ScenarioInputs): void {
    this.setStorageStatus(this.repository.saveCurrent(inputs));
  }

  private persistScenarios(scenarios: ScenarioSnapshot[]): void {
    this.scenariosState.set(scenarios);
    this.setStorageStatus(this.repository.saveScenarios(scenarios));
  }

  private setStorageStatus(saved: boolean): void {
    this.storageErrorState.set(saved ? null : 'Browser storage is unavailable or full. Changes remain active until you leave this page.');
  }
}