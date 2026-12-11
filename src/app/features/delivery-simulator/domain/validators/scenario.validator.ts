import { ScenarioInputs, ValidationIssue } from '../models/scenario.model';

export function validateScenarioInputs(inputs: ScenarioInputs): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const checks: Array<[keyof ScenarioInputs, number, number, number]> = [
    ['teamSize', inputs.teamSize, 1, 30],
    ['sprintVelocity', inputs.sprintVelocity, 5, 200],
    ['remainingWorkload', inputs.remainingWorkload, 10, 1000],
    ['scopeIncreaseFraction', inputs.scopeIncreaseFraction, 0, 1],
    ['blockerDays', inputs.blockerDays, 0, 30],
  ];

  for (const [field, value, min, max] of checks) {
    if (!Number.isFinite(value) || value < min || value > max) {
      issues.push({ field, message: `${field} must be between ${min} and ${max}.` });
    }
  }

  for (const field of ['teamSize', 'sprintVelocity', 'remainingWorkload', 'blockerDays'] as const) {
    if (Number.isFinite(inputs[field]) && !Number.isInteger(inputs[field])) {
      issues.push({ field, message: `${field} must be a whole number.` });
    }
  }

  const scopePercent = inputs.scopeIncreaseFraction * 100;
  if (Number.isFinite(scopePercent) && Math.abs(scopePercent - Math.round(scopePercent)) > 1e-9) {
    issues.push({ field: 'scopeIncreaseFraction', message: 'Scope increase must be in whole percentage points.' });
  }

  if (![1, 2, 3].includes(inputs.sprintDurationWeeks)) {
    issues.push({ field: 'sprintDurationWeeks', message: 'Sprint duration must be 1, 2, or 3 weeks.' });
  }

  if (!isValidDateOnly(inputs.startDate)) {
    issues.push({ field: 'startDate', message: 'Start date must be a valid ISO date (YYYY-MM-DD).' });
  }

  return issues;
}

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function dateOnlyToUtcDate(value: string): Date {
  if (!isValidDateOnly(value)) throw new RangeError('Date must be a valid ISO calendar date.');
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}
