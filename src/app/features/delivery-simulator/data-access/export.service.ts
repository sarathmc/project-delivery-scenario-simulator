import { Injectable } from '@angular/core';
import { ScenarioComparisonRow, ScenarioInputs } from '../domain/models/scenario.model';

export function serializeScenarioJson(inputs: ScenarioInputs): string {
  return JSON.stringify(inputs, null, 2);
}

export function serializeComparisonCsv(rows: readonly ScenarioComparisonRow[]): string {
  const header = ['Scenario', 'Estimated completion', 'Adjusted workload (points)', 'Estimated sprints', 'Delay (calendar days)', 'Capacity utilization (%)'];
  const lines = rows.map((row) => [
    csvCell(row.name),
    csvCell(row.estimatedCompletionDate),
    row.adjustedWorkload.toFixed(1),
    String(row.estimatedSprints),
    String(row.projectedDelayCalendarDays),
    row.capacityUtilizationPercent.toFixed(1),
  ].join(','));
  return [header.map(csvCell).join(','), ...lines].join('\r\n');
}

function csvCell(value: string): string {
  const safeValue = /^[\t\r\n ]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

@Injectable({ providedIn: 'root' })
export class ExportService {
  exportJson(inputs: ScenarioInputs): void {
    this.download('delivery-scenario.json', 'application/json', serializeScenarioJson(inputs));
  }

  exportComparisonCsv(rows: readonly ScenarioComparisonRow[]): void {
    this.download('delivery-scenario-comparison.csv', 'text/csv;charset=utf-8', serializeComparisonCsv(rows));
  }

  private download(filename: string, type: string, content: string): void {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}