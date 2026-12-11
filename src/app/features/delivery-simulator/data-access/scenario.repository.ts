import { Injectable } from '@angular/core';
import { ScenarioInputs, ScenarioSnapshot } from '../domain/models/scenario.model';
import { validateScenarioInputs } from '../domain/validators/scenario.validator';
import { StorageAdapter } from './storage.adapter';
import { calculateDeliveryForecast } from '../domain/calculators/delivery.calculator';

const CURRENT_SCENARIO_KEY = 'delivery-simulator.current-scenario';
const SAVED_SCENARIOS_KEY = 'delivery-simulator.saved-scenarios';

@Injectable({ providedIn: 'root' })
export class ScenarioRepository {
  private restoreWarningState: string | null = null;

  constructor(private readonly storage: StorageAdapter) {}

  get restoreWarning(): string | null {
    return this.restoreWarningState;
  }

  isAvailable(): boolean {
    return this.storage.isAvailable();
  }

  saveCurrent(inputs: ScenarioInputs): boolean {
    return isSupportedScenarioInputs(inputs) && this.storage.write(CURRENT_SCENARIO_KEY, JSON.stringify(inputs));
  }

  loadCurrent(): ScenarioInputs | null {
    const stored = this.storage.read(CURRENT_SCENARIO_KEY);
    if (!stored) return null;
    try {
      const parsed: unknown = JSON.parse(stored);
      if (typeof parsed !== 'object' || parsed === null) {
        this.restoreWarningState = 'Saved current scenario data was invalid and has been ignored.';
        return null;
      }
      if (!isSupportedScenarioInputs(parsed)) {
        this.restoreWarningState = 'Saved current scenario data is invalid or outside the supported forecast date range and has been ignored.';
        return null;
      }
      return parsed;
    } catch {
      this.restoreWarningState = 'Saved current scenario data could not be read and has been ignored.';
      return null;
    }
  }

  saveScenarios(scenarios: readonly ScenarioSnapshot[]): boolean {
    return scenarios.every(isScenarioSnapshot) && this.storage.write(SAVED_SCENARIOS_KEY, JSON.stringify(scenarios));
  }

  loadScenarios(): ScenarioSnapshot[] {
    const stored = this.storage.read(SAVED_SCENARIOS_KEY);
    if (!stored) return [];
    try {
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        this.restoreWarningState = 'Saved comparison data was invalid and has been ignored.';
        return [];
      }
      const validScenarios = parsed.filter(isScenarioSnapshot);
      if (validScenarios.length !== parsed.length) {
        this.restoreWarningState = 'Some saved comparisons were invalid and have been ignored.';
      }
      return validScenarios;
    } catch {
      this.restoreWarningState = 'Saved comparison data could not be read and has been ignored.';
      return [];
    }
  }
}

function isScenarioSnapshot(value: unknown): value is ScenarioSnapshot {
  if (typeof value !== 'object' || value === null) return false;
  const snapshot = value as Partial<ScenarioSnapshot>;
  return (
    typeof snapshot.id === 'string' &&
    typeof snapshot.name === 'string' &&
    snapshot.name.trim().length > 0 &&
    typeof snapshot.createdAt === 'string' &&
    typeof snapshot.updatedAt === 'string' &&
    isSupportedScenarioInputs(snapshot.inputs)
  );
}

function isSupportedScenarioInputs(value: unknown): value is ScenarioInputs {
  if (typeof value !== 'object' || value === null) return false;
  const inputs = value as ScenarioInputs;
  if (Object.keys(inputs).length !== 8 || typeof inputs.overtimeEnabled !== 'boolean' || validateScenarioInputs(inputs).length > 0) return false;
  try {
    calculateDeliveryForecast(inputs);
    return true;
  } catch {
    return false;
  }
}
