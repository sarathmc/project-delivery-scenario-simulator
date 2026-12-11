import { Component, Input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { DeliveryForecast } from '../../domain/models/scenario.model';
import { DateOnlyPipe } from '../date-only.pipe';

@Component({
  selector: 'app-kpi-summary',
  standalone: true,
  imports: [DatePipe, DecimalPipe, DateOnlyPipe],
  templateUrl: './kpi-summary.component.html',
  styleUrl: './kpi-summary.component.scss',
})
export class KpiSummaryComponent {
  @Input({ required: true }) forecast!: DeliveryForecast;
  @Input({ required: true }) baseline!: DeliveryForecast;
  @Input({ required: true }) projectedDelayDays!: number;
}
