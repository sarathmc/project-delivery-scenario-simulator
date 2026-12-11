import { Component, computed, input } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartData,
  ChartOptions,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { DecimalPipe } from '@angular/common';
import { DeliveryForecast, ScenarioInputs } from '../../domain/models/scenario.model';

interface ChartTableRow {
  readonly label: string;
  readonly value: number;
}

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

@Component({
  selector: 'app-forecast-visualizations',
  standalone: true,
  imports: [BaseChartDirective, DecimalPipe],
  templateUrl: './forecast-visualizations.component.html',
  styleUrl: './forecast-visualizations.component.scss',
})
export class ForecastVisualizationsComponent {
  readonly inputs = input.required<ScenarioInputs>();
  readonly forecast = input.required<DeliveryForecast>();
  readonly baseline = input.required<DeliveryForecast>();

  readonly deliveryRows = computed<ChartTableRow[]>(() => [
    { label: 'Baseline', value: this.baseline().deliveryDurationCalendarDays },
    { label: 'Revised', value: this.forecast().deliveryDurationCalendarDays },
  ]);

  readonly deliveryData = computed<ChartData<'bar'>>(() => ({
    labels: this.deliveryRows().map(({ label }) => label),
    datasets: [{
      label: 'Calendar days from plan start',
      data: this.deliveryRows().map(({ value }) => value),
      backgroundColor: ['#596f86', '#3c7fce'],
      borderColor: '#ffffff',
      borderWidth: 1,
      borderRadius: 7,
    }],
  }));

  readonly workloadRows = computed<ChartTableRow[]>(() => [
    { label: 'Remaining work', value: this.inputs().remainingWorkload },
    { label: 'Added scope', value: this.forecast().adjustedWorkload - this.inputs().remainingWorkload },
    { label: 'Adjusted total', value: this.forecast().adjustedWorkload },
  ]);

  readonly workloadData = computed<ChartData<'bar'>>(() => ({
    labels: this.workloadRows().map(({ label }) => label),
    datasets: [{
      label: 'Story points',
      data: this.workloadRows().map(({ value }) => value),
      backgroundColor: ['#596f86', '#b45309', '#3c7fce'],
      borderColor: '#ffffff',
      borderWidth: 1,
      borderRadius: 7,
    }],
  }));

  readonly timelineRows = computed<ChartTableRow[]>(() => {
    const forecast = this.forecast();
    return Array.from({ length: forecast.estimatedSprints + 1 }, (_, sprint) => ({
      label: sprint === 0 ? 'Start' : `Sprint ${sprint}`,
      value: Math.max(0, forecast.adjustedWorkload - sprint * forecast.effectiveSprintCapacity),
    }));
  });

  readonly timelineData = computed<ChartData<'line'>>(() => ({
    labels: this.timelineRows().map(({ label }) => label),
    datasets: [{
      label: 'Remaining story points',
      data: this.timelineRows().map(({ value }) => value),
      borderColor: '#3c7fce',
      backgroundColor: '#dcecff',
      fill: true,
      tension: .25,
    }],
  }));

  readonly capacityRows = computed<ChartTableRow[]>(() => [
    { label: 'Utilized capacity', value: this.forecast().capacityUtilizationPercent },
    { label: 'Modeled buffer', value: 100 - this.forecast().capacityUtilizationPercent },
  ]);

  readonly capacityData = computed<ChartData<'doughnut'>>(() => ({
    labels: this.capacityRows().map(({ label }) => label),
    datasets: [{
      data: this.capacityRows().map(({ value }) => value),
      backgroundColor: ['#3c7fce', '#526b84'],
      borderColor: '#ffffff',
      borderWidth: 2,
    }],
  }));

  readonly barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, grid: { color: '#edf1f5' } }, x: { grid: { display: false } } },
  };
  readonly lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#edf1f5' } },
      x: { grid: { display: false }, ticks: { autoSkip: true, maxTicksLimit: 5, maxRotation: 0 } },
    },
  };
  readonly doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: { legend: { position: 'bottom' } },
  };
}