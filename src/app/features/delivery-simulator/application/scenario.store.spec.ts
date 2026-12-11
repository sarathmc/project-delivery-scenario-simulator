import { TestBed } from '@angular/core/testing';
import { ScenarioStore } from './scenario.store';
import { DEFAULT_SCENARIO_INPUTS, SCENARIO_PRESETS } from '../domain/models/scenario.model';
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

  it('applies every named preset and recomputes its forecast from deterministic inputs', () => {
    const store = TestBed.inject(ScenarioStore);
    store.saveScenario('Keep saved plan');
    const savedScenario = store.scenarios()[0];
    const expected = [
      { name: 'Original Plan', teamSize: 6, sprintVelocity: 40, workload: 240, scope: 0.1, blockers: 2, overtime: false, adjustedWorkload: 264, sprints: 7, days: 100 },
      { name: 'Increased Scope', teamSize: 6, sprintVelocity: 40, workload: 240, scope: 0.5, blockers: 2, overtime: false, adjustedWorkload: 360, sprints: 9, days: 128 },
      { name: 'Reduced Team', teamSize: 3, sprintVelocity: 40, workload: 240, scope: 0.1, blockers: 2, overtime: false, adjustedWorkload: 264, sprints: 7, days: 100 },
      { name: 'Additional Blockers', teamSize: 6, sprintVelocity: 40, workload: 240, scope: 0.1, blockers: 10, overtime: false, adjustedWorkload: 264, sprints: 7, days: 108 },
      { name: 'Overtime Enabled', teamSize: 6, sprintVelocity: 40, workload: 240, scope: 0.1, blockers: 2, overtime: true, adjustedWorkload: 264, sprints: 6, days: 86 },
    ];

    expect(SCENARIO_PRESETS.map((preset) => preset.name)).toEqual(expected.map((preset) => preset.name));
    expected.forEach((preset, index) => {
      expect(store.applyPreset(SCENARIO_PRESETS[index].id)).toBeTrue();
      expect(store.inputs()).toEqual({
        ...DEFAULT_SCENARIO_INPUTS,
        teamSize: preset.teamSize,
        sprintVelocity: preset.sprintVelocity,
        remainingWorkload: preset.workload,
        scopeIncreaseFraction: preset.scope,
        blockerDays: preset.blockers,
        overtimeEnabled: preset.overtime,
      });

      expect(store.forecast().adjustedWorkload).toBe(preset.adjustedWorkload);
      expect(store.forecast().estimatedSprints).toBe(preset.sprints);
      expect(store.forecast().deliveryDurationCalendarDays).toBe(preset.days);
      expect(store.selectedPresetId()).toBe(SCENARIO_PRESETS[index].id);
      expect(store.statusMessage()).toContain(preset.name);
      expect(store.scenarios()).toEqual([savedScenario]);
    });
  });

  it('keeps total-team velocity unchanged when team size changes', () => {
    const store = TestBed.inject(ScenarioStore);

    store.applyPreset('reduced-team');

    expect(store.inputs().teamSize).toBe(3);
    expect(store.inputs().sprintVelocity).toBe(40);
    expect(store.forecast().effectiveSprintCapacity).toBe(40);
    expect(store.forecast().estimatedSprints).toBe(7);
    expect(store.forecast().deliveryDurationCalendarDays).toBe(100);
  });

  it('uses Custom Plan to clear the active preset without changing inputs', () => {
    const store = TestBed.inject(ScenarioStore);
    const originalInputs = store.inputs();

    expect(store.applyPreset('increased-scope')).toBeTrue();
    const presetInputs = store.inputs();
    expect(store.selectedPresetId()).toBe('increased-scope');

    expect(store.applyPreset(null)).toBeTrue();
    expect(store.inputs()).toEqual(presetInputs);
    expect(store.selectedPresetId()).toBeNull();
    expect(store.statusMessage()).toContain('Current inputs preserved');

    expect(store.applyPreset('original-plan')).toBeTrue();
    store.updateInputs({ remainingWorkload: originalInputs.remainingWorkload + 1 });
    expect(store.selectedPresetId()).toBeNull();
  });

  it('announces every scenario operation and creates a new announcement for identical messages', () => {
    const store = TestBed.inject(ScenarioStore);

    store.applyPreset('original-plan');
    const firstAnnouncement = store.announcement();
    store.applyPreset('original-plan');
    const repeatedAnnouncement = store.announcement();
    expect(repeatedAnnouncement.id).toBeGreaterThan(firstAnnouncement.id);
    expect(repeatedAnnouncement.message).toBe(firstAnnouncement.message);

    store.reset();
    expect(store.statusMessage()).toContain('Original Plan restored');
    store.saveScenario('Announcement plan');
    expect(store.statusMessage()).toContain('saved');
    store.applyScenario(store.scenarios()[0].id);
    expect(store.statusMessage()).toContain('loaded');
    store.renameScenario(store.scenarios()[0].id, 'Renamed announcement plan');
    expect(store.statusMessage()).toContain('renamed');
    store.selectScenario(store.scenarios()[0].id, true);
    expect(store.statusMessage()).toContain('selected for comparison');
    store.exportCurrentScenario();
    expect(store.statusMessage()).toContain('JSON export started');
    store.exportComparison();
    expect(store.statusMessage()).toContain('CSV export started');
    store.deleteScenario(store.scenarios()[0].id);
    expect(store.statusMessage()).toContain('deleted');
  });

  it('rejects blank and completion-overflow dates without changing or persisting the last valid inputs', () => {
    const store = TestBed.inject(ScenarioStore);
    const original = store.inputs();
    const stored = localStorage.getItem('delivery-simulator.current-scenario');

    expect(store.updateInputs({ startDate: '' })).toBeFalse();
    expect(store.inputs()).toEqual(original);
    expect(store.inputIssues()[0].field).toBe('startDate');
    expect(localStorage.getItem('delivery-simulator.current-scenario')).toBe(stored);

    expect(store.updateInputs({ startDate: '9999-12-31' })).toBeFalse();
    expect(store.inputs()).toEqual(original);
    expect(store.inputIssues()[0].message).toContain('December 31, 9999');
    expect(localStorage.getItem('delivery-simulator.current-scenario')).toBe(stored);
  });
});
