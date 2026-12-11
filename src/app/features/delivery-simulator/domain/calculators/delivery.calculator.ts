import { DeliveryForecast, OVERTIME_MULTIPLIER, ScenarioInputs } from '../models/scenario.model';
import { isValidDateOnly, validateScenarioInputs } from '../validators/scenario.validator';

export function addCalendarDays(dateOnly: string, days: number): string {
  if (!isValidDateOnly(dateOnly) || !Number.isInteger(days)) {
    throw new RangeError('Calendar date and day offset must be valid whole-day values.');
  }
  const date = new Date(`${dateOnly}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  const result = date.toISOString().slice(0, 10);
  if (!isValidDateOnly(result)) {
    throw new CompletionDateOutOfRangeError();
  }
  return result;
}

export function differenceInCalendarDays(dateOnly: string, baselineDateOnly: string): number {
  const date = new Date(`${dateOnly}T00:00:00.000Z`).getTime();
  const baseline = new Date(`${baselineDateOnly}T00:00:00.000Z`).getTime();
  return Math.round((date - baseline) / 86_400_000);
}

export class CompletionDateOutOfRangeError extends RangeError {
  constructor() {
    super('Calculated date is outside the supported four-digit ISO year range.');
    this.name = 'CompletionDateOutOfRangeError';
  }
}

export function calculateDeliveryForecast(inputs: ScenarioInputs): DeliveryForecast {
  const issues = validateScenarioInputs(inputs);
  if (issues.length > 0) {
    throw new RangeError(issues.map((issue) => issue.message).join(' '));
  }

  const adjustedWorkload = inputs.remainingWorkload * (1 + inputs.scopeIncreaseFraction);
  const effectiveSprintCapacity = inputs.sprintVelocity * (inputs.overtimeEnabled ? OVERTIME_MULTIPLIER : 1);
  if (effectiveSprintCapacity <= 0) throw new RangeError('Effective sprint capacity must be positive.');

  const estimatedSprints = Math.ceil(adjustedWorkload / effectiveSprintCapacity);
  const deliveryDurationCalendarDays = estimatedSprints * inputs.sprintDurationWeeks * 7 + inputs.blockerDays;
  const totalAvailableCapacity = estimatedSprints * effectiveSprintCapacity;

  return {
    adjustedWorkload,
    effectiveSprintCapacity,
    estimatedSprints,
    deliveryDurationCalendarDays,
    estimatedCompletionDate: addCalendarDays(inputs.startDate, deliveryDurationCalendarDays),
    capacityUtilizationPercent: Math.min(100, (adjustedWorkload / totalAvailableCapacity) * 100),
    deliveryBuffer: totalAvailableCapacity - adjustedWorkload,
  };
}
