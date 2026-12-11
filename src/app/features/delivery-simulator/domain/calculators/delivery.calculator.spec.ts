import { calculateDeliveryForecast, addCalendarDays } from './delivery.calculator';
import { ScenarioInputs } from '../models/scenario.model';

const scenario: ScenarioInputs = {
  teamSize: 6,
  sprintVelocity: 40,
  remainingWorkload: 240,
  scopeIncreaseFraction: 0.1,
  blockerDays: 2,
  sprintDurationWeeks: 2,
  overtimeEnabled: false,
  startDate: '2024-02-25',
};

describe('calculateDeliveryForecast', () => {
  it('calculates whole-team capacity, scope, sprints, duration and buffer', () => {
    const forecast = calculateDeliveryForecast(scenario);

    expect(forecast.adjustedWorkload).toBe(264);
    expect(forecast.effectiveSprintCapacity).toBe(40);
    expect(forecast.estimatedSprints).toBe(7);
    expect(forecast.deliveryDurationCalendarDays).toBe(100);
    expect(forecast.deliveryBuffer).toBe(16);
    expect(forecast.capacityUtilizationPercent).toBeCloseTo(94.2857, 4);
  });

  it('applies the documented overtime multiplier without multiplying by team size', () => {
    const forecast = calculateDeliveryForecast({ ...scenario, overtimeEnabled: true });

    expect(forecast.effectiveSprintCapacity).toBe(44);
    expect(forecast.estimatedSprints).toBe(6);
  });

  it('uses calendar arithmetic across leap day and month boundaries', () => {
    expect(addCalendarDays('2024-02-28', 2)).toBe('2024-03-01');
    expect(addCalendarDays('2023-12-31', 1)).toBe('2024-01-01');
  });

  it('rejects invalid input instead of calculating with it', () => {
    expect(() => calculateDeliveryForecast({ ...scenario, sprintVelocity: 0 })).toThrowError(RangeError);
    expect(() => calculateDeliveryForecast({ ...scenario, startDate: '2024-02-30' })).toThrowError(RangeError);
  });

  it('rejects completion dates outside the supported four-digit ISO year range', () => {
    expect(() => calculateDeliveryForecast({ ...scenario, startDate: '9999-12-31' })).toThrowError(RangeError);
  });

  it('preserves the existing scope, reduced-team, and blocker scenario semantics', () => {
    const increasedScope = calculateDeliveryForecast({ ...scenario, scopeIncreaseFraction: 0.5 });
    const reducedTeam = calculateDeliveryForecast({ ...scenario, teamSize: 3 });
    const additionalBlockers = calculateDeliveryForecast({ ...scenario, blockerDays: 10 });

    expect(increasedScope.adjustedWorkload).toBe(360);
    expect(increasedScope.estimatedSprints).toBe(9);
    expect(reducedTeam.effectiveSprintCapacity).toBe(40);
    expect(additionalBlockers.deliveryDurationCalendarDays).toBe(scenario.sprintDurationWeeks * 7 * 7 + 10);
    expect(additionalBlockers.deliveryDurationCalendarDays - calculateDeliveryForecast(scenario).deliveryDurationCalendarDays).toBe(8);
  });
});
