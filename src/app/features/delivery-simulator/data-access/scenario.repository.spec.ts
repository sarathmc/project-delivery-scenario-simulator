import { ScenarioRepository } from './scenario.repository';
import { StorageAdapter } from './storage.adapter';
import { DEFAULT_SCENARIO_INPUTS, ScenarioSnapshot } from '../domain/models/scenario.model';

describe('ScenarioRepository', () => {
  let repository: ScenarioRepository;

  beforeEach(() => {
    localStorage.clear();
    repository = new ScenarioRepository(new StorageAdapter());
  });

  afterEach(() => localStorage.clear());

  it('saves and restores only validated current inputs', () => {
    const inputs = { ...DEFAULT_SCENARIO_INPUTS, remainingWorkload: 310 };

    expect(repository.saveCurrent(inputs)).toBeTrue();
    expect(repository.loadCurrent()).toEqual(inputs);

    localStorage.setItem('delivery-simulator.current-scenario', '{malformed');
    expect(repository.loadCurrent()).toBeNull();
    expect(repository.restoreWarning).toContain('could not be read');
  });

  it('persists named scenarios and filters malformed snapshots on restore', () => {
    const scenario: ScenarioSnapshot = {
      id: 'scenario-1',
      name: 'Higher scope',
      inputs: { ...DEFAULT_SCENARIO_INPUTS, scopeIncreaseFraction: 0.3 },
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    expect(repository.saveScenarios([scenario])).toBeTrue();
    expect(repository.loadScenarios()).toEqual([scenario]);

    localStorage.setItem('delivery-simulator.saved-scenarios', JSON.stringify([scenario, { id: 'bad' }]));
    expect(repository.loadScenarios()).toEqual([scenario]);
  });

  it('rejects completion-overflow inputs on save and restore for current and named scenarios', () => {
    const overflow = { ...DEFAULT_SCENARIO_INPUTS, startDate: '9999-12-31' };
    const snapshot: ScenarioSnapshot = {
      id: 'overflow',
      name: 'Unsupported completion',
      inputs: overflow,
      createdAt: '2026-12-10T00:00:00.000Z',
      updatedAt: '2026-12-10T00:00:00.000Z',
    };

    expect(repository.saveCurrent(overflow)).toBeFalse();
    expect(localStorage.getItem('delivery-simulator.current-scenario')).toBeNull();
    localStorage.setItem('delivery-simulator.current-scenario', JSON.stringify(overflow));
    expect(repository.loadCurrent()).toBeNull();
    expect(repository.restoreWarning).toContain('supported forecast date range');

    expect(repository.saveScenarios([snapshot])).toBeFalse();
    localStorage.setItem('delivery-simulator.saved-scenarios', JSON.stringify([snapshot]));
    expect(repository.loadScenarios()).toEqual([]);
  });
});
