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

export type ScenarioPresetId = 'original-plan' | 'increased-scope' | 'reduced-team' | 'additional-blockers' | 'overtime-enabled';

export interface ScenarioPreset {
  readonly id: ScenarioPresetId;
  readonly name: string;
  readonly description: string;
  readonly inputs: ScenarioInputs;
}

export const SCENARIO_PRESETS: readonly ScenarioPreset[] = [
  { id: 'original-plan', name: 'Original Plan', description: 'The documented baseline plan.', inputs: { ...DEFAULT_SCENARIO_INPUTS } },
  { id: 'increased-scope', name: 'Increased Scope', description: 'Raises scope to 50% while retaining baseline capacity.', inputs: { ...DEFAULT_SCENARIO_INPUTS, scopeIncreaseFraction: 0.5 } },
  { id: 'reduced-team', name: 'Reduced Team', description: 'Models three people while retaining the documented 40-point total-team velocity.', inputs: { ...DEFAULT_SCENARIO_INPUTS, teamSize: 3 } },
  { id: 'additional-blockers', name: 'Additional Blockers', description: 'Adds 10 calendar days of aggregate blocker delay.', inputs: { ...DEFAULT_SCENARIO_INPUTS, blockerDays: 10 } },
  { id: 'overtime-enabled', name: 'Overtime Enabled', description: 'Applies the documented 10% theoretical capacity uplift.', inputs: { ...DEFAULT_SCENARIO_INPUTS, overtimeEnabled: true } },
];
