import { TestBed } from '@angular/core/testing';
import { ScenarioStore } from './scenario.store';
import { DEFAULT_SCENARIO_INPUTS } from '../domain/models/scenario.model';
import { ScenarioRepository } from '../data-access/scenario.repository';

describe('ScenarioStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [ScenarioStore] });
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('saves current inputs and derives comparison forecasts for selected snapshots', () => {
    const store = TestBed.inject(ScenarioStore);
    store.updateInputs({ remainingWorkload: 360 });
    store.saveScenario('Bigger workload');
    const saved = store.scenarios()[0];

    store.selectScenario(saved.id, true);

    expect(store.inputs().remainingWorkload).toBe(360);
    expect(store.comparisonRows()[0].adjustedWorkload).toBeCloseTo(396, 8);
    expect(JSON.parse(localStorage.getItem('delivery-simulator.current-scenario') ?? '{}').remainingWorkload).toBe(360);

    store.renameScenario(saved.id, 'Renamed plan');
    expect(store.scenarios()[0].name).toBe('Renamed plan');
    store.deleteScenario(saved.id);
    expect(store.scenarios()).toEqual([]);
    expect(store.comparisonRows()).toEqual([]);
  });

  it('restores persisted inputs into a new store instance and reset returns to defaults', () => {
    const firstStore = TestBed.inject(ScenarioStore);
    firstStore.updateInputs({ blockerDays: 10 });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ScenarioStore] });
    const restoredStore = TestBed.inject(ScenarioStore);

    expect(restoredStore.inputs().blockerDays).toBe(10);
    restoredStore.reset();
    expect(restoredStore.inputs()).toEqual(DEFAULT_SCENARIO_INPUTS);
  });

  it('keeps edits active and exposes a recoverable warning when browser storage fails', () => {
    const repository = TestBed.inject(ScenarioRepository);
    spyOn(repository, 'saveCurrent').and.returnValue(false);
    const store = TestBed.inject(ScenarioStore);

    store.updateInputs({ blockerDays: 12 });

    expect(store.inputs().blockerDays).toBe(12);
    expect(store.storageError()).toContain('unavailable or full');
  });
});