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

  readonly deliveryData = computed<ChartData<'bar'>>(() => ({
    labels: ['Baseline', 'Revised'],
    datasets: [{
      label: 'Calendar days from plan start',
      data: [this.baseline().deliveryDurationCalendarDays, this.forecast().deliveryDurationCalendarDays],
      backgroundColor: ['#9bb2cb', '#3c7fce'],
      borderRadius: 7,
    }],
  }));

  readonly workloadData = computed<ChartData<'bar'>>(() => ({
    labels: ['Remaining work', 'Added scope', 'Adjusted total'],
    datasets: [{
      label: 'Story points',
      data: [
        this.inputs().remainingWorkload,
        this.forecast().adjustedWorkload - this.inputs().remainingWorkload,
        this.forecast().adjustedWorkload,
      ],
      backgroundColor: ['#9bb2cb', '#e7a74f', '#3c7fce'],
      borderRadius: 7,
    }],
  }));

  readonly timelineData = computed<ChartData<'line'>>(() => {
    const forecast = this.forecast();
    const labels = Array.from({ length: forecast.estimatedSprints + 1 }, (_, sprint) => sprint === 0 ? 'Start' : `Sprint ${sprint}`);
    const remaining = labels.map((_, sprint) => Math.max(0, forecast.adjustedWorkload - sprint * forecast.effectiveSprintCapacity));
    return {
      labels,
      datasets: [{ label: 'Remaining story points', data: remaining, borderColor: '#3c7fce', backgroundColor: '#dcecff', fill: true, tension: .25 }],
    };
  });

  readonly capacityData = computed<ChartData<'doughnut'>>(() => ({
    labels: ['Utilized capacity', 'Modeled buffer'],
    datasets: [{
      data: [this.forecast().capacityUtilizationPercent, 100 - this.forecast().capacityUtilizationPercent],
      backgroundColor: ['#3c7fce', '#e7edf4'],
      borderWidth: 0,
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
    scales: { y: { beginAtZero: true, grid: { color: '#edf1f5' } }, x: { grid: { display: false } } },
  };
  readonly doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: { legend: { position: 'bottom' } },
  };
}