import { ScenarioInputs } from '../models/scenario.model';
import { isValidDateOnly, validateScenarioInputs } from './scenario.validator';

const scenario: ScenarioInputs = {
  teamSize: 6,
  sprintVelocity: 40,
  remainingWorkload: 240,
  scopeIncreaseFraction: 0,
  blockerDays: 0,
  sprintDurationWeeks: 2,
  overtimeEnabled: false,
  startDate: '2024-02-29',
};

describe('scenario validation', () => {
  it('accepts valid ranges and a leap-day date', () => {
    expect(validateScenarioInputs(scenario)).toEqual([]);
    expect(isValidDateOnly('2024-02-29')).toBeTrue();
  });

  it('rejects non-finite, out-of-range and invalid date values', () => {
    const issues = validateScenarioInputs({ ...scenario, teamSize: Number.NaN, blockerDays: 31, startDate: '2023-02-29' });

    expect(issues.map((issue) => issue.field)).toEqual(['teamSize', 'blockerDays', 'startDate']);
  });

  it('rejects fractional values the controls cannot represent', () => {
    const issues = validateScenarioInputs({ ...scenario, teamSize: 6.5, scopeIncreaseFraction: 0.105, blockerDays: 0.5 });

    expect(issues.map((issue) => issue.field)).toEqual(['teamSize', 'blockerDays', 'scopeIncreaseFraction']);
  });
});