export interface ScenarioInputs {
  readonly teamSize: number;
  readonly sprintVelocity: number;
  readonly remainingWorkload: number;
  readonly scopeIncreaseFraction: number;
  readonly blockerDays: number;
  readonly sprintDurationWeeks: 1 | 2 | 3;
  readonly overtimeEnabled: boolean;
  readonly startDate: string;
}

export interface ScenarioSnapshot {
  readonly id: string;
  readonly name: string;
  readonly inputs: ScenarioInputs;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly isBaseline?: boolean;
}

export interface DeliveryForecast {
  readonly adjustedWorkload: number;
  readonly effectiveSprintCapacity: number;
  readonly estimatedSprints: number;
  readonly deliveryDurationCalendarDays: number;
  readonly estimatedCompletionDate: string;
  readonly capacityUtilizationPercent: number;
  readonly deliveryBuffer: number;
}

export interface ScenarioComparisonRow {
  readonly id: string;
  readonly name: string;
  readonly estimatedCompletionDate: string;
  readonly adjustedWorkload: number;
  readonly estimatedSprints: number;
  readonly projectedDelayCalendarDays: number;
  readonly capacityUtilizationPercent: number;
}

export interface ValidationIssue {
  readonly field: keyof ScenarioInputs;
  readonly message: string;
}

export const DEFAULT_SCENARIO_INPUTS: ScenarioInputs = {
  teamSize: 6,
  sprintVelocity: 40,
  remainingWorkload: 240,
  scopeIncreaseFraction: 0.1,
  blockerDays: 2,
  sprintDurationWeeks: 2,
  overtimeEnabled: false,
  startDate: new Date().toISOString().slice(0, 10),
};

export const OVERTIME_MULTIPLIER = 1.1;