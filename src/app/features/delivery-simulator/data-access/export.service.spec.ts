import { ScenarioComparisonRow, ScenarioInputs } from '../domain/models/scenario.model';
import { serializeComparisonCsv, serializeScenarioJson } from './export.service';

describe('scenario export serialization', () => {
  const inputs: ScenarioInputs = {
    teamSize: 6,
    sprintVelocity: 40,
    remainingWorkload: 240,
    scopeIncreaseFraction: 0.1,
    blockerDays: 2,
    sprintDurationWeeks: 2,
    overtimeEnabled: false,
    startDate: '2024-02-29',
  };

  it('serializes current inputs as readable JSON', () => {
    expect(JSON.parse(serializeScenarioJson(inputs))).toEqual(inputs);
  });

  it('quotes CSV values and escapes embedded quotes', () => {
    const row: ScenarioComparisonRow = {
      id: 'one',
      name: 'Plan, "A"',
      estimatedCompletionDate: '2024-04-01',
      adjustedWorkload: 264,
      estimatedSprints: 7,
      projectedDelayCalendarDays: 4,
      capacityUtilizationPercent: 94.2857,
    };
    const csv = serializeComparisonCsv([row]);

    expect(csv).toContain('"Plan, ""A"""');
    expect(csv.split('\r\n')).toHaveSize(2);
    expect(csv).toContain('"2024-04-01",264.0,7,4,94.3');
  });

  it('neutralizes spreadsheet formulas in scenario names', () => {
    const row: ScenarioComparisonRow = {
      id: 'formula',
      name: '=HYPERLINK("https://example.invalid","click")',
      estimatedCompletionDate: '2024-04-01',
      adjustedWorkload: 264,
      estimatedSprints: 7,
      projectedDelayCalendarDays: 4,
      capacityUtilizationPercent: 94.2857,
    };

    expect(serializeComparisonCsv([row])).toContain("\"'=HYPERLINK(\"\"https://example.invalid\"\",\"\"click\"\")\"");
  });
});